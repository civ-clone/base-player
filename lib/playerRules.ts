import { defeat, destroyUnits } from './defeat';
import { emitAdded, emitDefeated, emitVisibilityChanged } from './events';
import { endTurnActions, hasNoOtherMandatoryActions } from './endTurn';
import { isInGame, isStillToMove, leaveGame, stopMoving } from './leaveGame';
import Action from '@civ-clone/core-player/Rules/Action';
import Added from '@civ-clone/core-player/Rules/Added';
import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import Lost from '@civ-clone/core-city/Rules/Lost';
import Pillaged from '@civ-clone/core-tile-improvement/Rules/Pillaged';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import Rule from '@civ-clone/core-rule/Rule';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import Visibility from '@civ-clone/core-unit/Rules/Visibility';
import VisibilityChanged from '@civ-clone/core-player-world/Rules/Player/VisibilityChanged';
import Yield from '@civ-clone/core-yield/Yield';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isDefeated from './isDefeatedWithFounders';
import processCityYields from './processCityYields';
import resetUnits from './resetUnits';
import revealTile from './revealTile';
import updatePlayerTiles from './updatePlayerTiles';

export type PlayerRulesGame = Pick<
  Game,
  | 'cities'
  | 'clients'
  | 'currentPlayers'
  | 'engine'
  | 'players'
  | 'playerWorlds'
  | 'rules'
  | 'units'
>;

/**
 * The rules of a player's life that every rule set has, each under `<prefix>:<what it's about>/<when>/<what it does>`:
 *
 * - `prefix:city/lost/defeat-when-last-city` and `prefix:unit/destroyed/defeat-when-no-cities`: who is out of the game
 *   (`isDefeatedWithFounders`), but for the barbarians, who never are;
 * - `prefix:player/defeated/…`: `remove-current-player`, `unregister`, `destroy-units`, and `emit`;
 * - `prefix:player/action/end-turn`, once nothing else has to be done;
 * - `prefix:player/turn-start/process-city-yields`, for `yields` in their order, and `reset-units`;
 * - `prefix:player/added/emit` and `prefix:player/visibility-changed/emit`, for clients;
 * - `prefix:tile-improvement/{built,pillaged,removed}/update-player-tiles`;
 * - `prefix:unit/visibility/reveal-tile`.
 */
export const playerRules = (
  prefix: string,
  {
    cities,
    clients,
    currentPlayers,
    engine,
    players,
    playerWorlds,
    rules,
    units,
  }: PlayerRulesGame,
  yields: (typeof Yield)[]
): Rule<any, any>[] => {
  const endOfTurn: Action = new Action(
    `${prefix}:player/action/end-turn`,
    // `Low` is probably enough in most cases, but just to make sure, it's over 9000
    new Priority(9001),
    // Switched off while it asks, to prevent infinite recursion; only whether there is another is asked
    //  (civ-clone/web-renderer#1081).
    new Criterion((player: Player) =>
      hasNoOtherMandatoryActions(player, endOfTurn)
    ),
    new Effect((player: Player) => endTurnActions(player))
  );

  return [
    // Once for each loss, as the player who held the city: a size 1 city razed in its capture is the old owner's loss
    //  alone, never the capturer's (civ-clone/web-renderer#627).
    new Lost(
      `${prefix}:city/lost/defeat-when-last-city`,
      new Criterion(
        (city: City, player: Player): boolean => !isBarbarian(player)
      ),
      new Criterion((city: City, player: Player): boolean =>
        isDefeated(player, cities, units, clients, city)
      ),
      // `defeat` passes over a player already out: a lost city's units are disbanded, and when it was the player's
      //  last, the first of those to go can be what defeats them (civ-clone/web-renderer#600).
      new Effect((city: City, player: Player, by: Player | null): void =>
        defeat(player, by, players, rules)
      )
    ),
    endOfTurn,
    new Added(
      `${prefix}:player/added/emit`,
      new Effect((player: Player): void => {
        emitAdded(player, engine);
      })
    ),
    new Defeated(
      `${prefix}:player/defeated/remove-current-player`,
      new Criterion((player: Player) => isStillToMove(player, currentPlayers)),
      new Effect((player: Player) => stopMoving(player, currentPlayers))
    ),
    new Defeated(
      `${prefix}:player/defeated/unregister`,
      new Criterion((player: Player) => isInGame(player, players)),
      new Effect((player: Player) => leaveGame(player, players))
    ),
    new Defeated(
      `${prefix}:player/defeated/destroy-units`,
      new Effect((player: Player, by: Player | null): void =>
        destroyUnits(player, by, rules, units)
      )
    ),
    new Defeated(
      `${prefix}:player/defeated/emit`,
      new Effect((player: Player, by: Player | null): void => {
        emitDefeated(player, by, engine);
      })
    ),
    new TurnStart(
      `${prefix}:player/turn-start/process-city-yields`,
      new High(),
      // Once a city is gone, none of the rest of its yields are processed: one that starves away on its food completes
      //  nothing on its shields (civ-clone/web-renderer#975).
      new Effect((player: Player): void => {
        processCityYields(player, yields, cities, rules);
      })
    ),
    new TurnStart(
      `${prefix}:player/turn-start/reset-units`,
      new Effect((player: Player): void => resetUnits(player, units))
    ),
    new VisibilityChanged(
      `${prefix}:player/visibility-changed/emit`,
      new Effect((tile: Tile, player: Player): void => {
        emitVisibilityChanged(tile, player, engine);
      })
    ),
    // Each player who knows the tile sees its yields change.
    new Built(
      `${prefix}:tile-improvement/built/update-player-tiles`,
      updatePlayerTiles(players, playerWorlds)
    ),
    new Pillaged(
      `${prefix}:tile-improvement/pillaged/update-player-tiles`,
      updatePlayerTiles(players, playerWorlds)
    ),
    new Removed(
      `${prefix}:tile-improvement/removed/update-player-tiles`,
      updatePlayerTiles(players, playerWorlds)
    ),
    new Destroyed(
      `${prefix}:unit/destroyed/defeat-when-no-cities`,
      new Criterion((unit: Unit): boolean => !isBarbarian(unit.player())),
      new Criterion((unit: Unit): boolean =>
        isDefeated(unit.player(), cities, units, clients, unit, true)
      ),
      // Whether they're already out is `defeat`'s to say, not a `Criterion`'s: every `Criterion` is evaluated before any
      //  `Effect` runs, and an earlier `Effect` can be what defeats the player (civ-clone/web-renderer#600).
      new Effect((unit: Unit, by: Player | null): void => {
        defeat(unit.player(), by, players, rules);
      })
    ),
    new Visibility(
      `${prefix}:unit/visibility/reveal-tile`,
      new Effect((tile: Tile, player: Player): void =>
        revealTile(tile, player, playerWorlds)
      )
    ),
  ];
};

export default playerRules;
