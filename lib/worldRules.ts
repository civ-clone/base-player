import Built from '@civ-clone/core-world/Rules/Built';
import Client from '@civ-clone/core-client/Client';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerWorld from '@civ-clone/core-player-world/PlayerWorld';
import World from '@civ-clone/core-world/World';
import seatPlayers from './seatPlayers';

export type WorldRulesGame = Pick<
  Game,
  | 'attributes'
  | 'cityNames'
  | 'civilizations'
  | 'clients'
  | 'engine'
  | 'leaders'
  | 'playerWorlds'
  | 'players'
  | 'rules'
  | 'traits'
>;

export type WorldRulesOptions = {
  /** What a rule set does for the start as a whole, once everybody has their start tile and units: helping a poor one. */
  seated?: (world: World, players: Player[]) => void;
};

/**
 * What every rule set does once a new game's `world` is built, each rule under `prefix`: each player has their own view
 *  of it, they're all seated (`seatPlayers`), and the game starts. It starts whatever happens to the rest, which is
 *  reported: one that never starts can't even be left.
 */
export const worldRules = (
  prefix: string,
  {
    attributes,
    cityNames,
    civilizations,
    clients,
    engine,
    leaders,
    playerWorlds,
    players,
    rules,
    traits,
  }: WorldRulesGame,
  { seated }: WorldRulesOptions = {}
): Built[] => [
  new Built(
    `${prefix}:world/built/register-player-worlds`,
    new Effect((world: World): void =>
      players
        .entries()
        .forEach((player: Player): void =>
          playerWorlds.register(new PlayerWorld(player, world, rules))
        )
    )
  ),
  new Built(
    `${prefix}:world/built/choose-start-tiles`,
    new Effect((world: World): void => {
      engine.emit('world:generate-start-tiles');

      // Made a promise of, so that what's thrown at once is caught as well.
      new Promise<void>((resolve): void =>
        resolve(
          seatPlayers(
            world,
            clients,
            civilizations,
            leaders,
            attributes,
            cityNames,
            traits,
            rules
          )
        )
      )
        .then((): void =>
          seated?.(
            world,
            (clients.entries() as Client[]).map((client) => client.player())
          )
        )
        .catch((error: unknown): void =>
          console.error(`${prefix}: not everybody's start went well.`, error)
        )
        .then((): void => {
          engine.emit('game:start');
        });
    })
  ),
  new Built(
    `${prefix}:world/built/emit`,
    new Effect((world: World): void => {
      engine.emit('world:built', world);
    })
  ),
];

export default worldRules;
