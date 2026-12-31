import { Game } from '@civ-clone/core-game';
import Rule from '@civ-clone/core-rule/Rule';
import Yield from '@civ-clone/core-yield/Yield';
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
export declare const playerRules: (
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
) => Rule<any, any>[];
export default playerRules;
