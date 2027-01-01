import Built from '@civ-clone/core-world/Rules/Built';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import World from '@civ-clone/core-world/World';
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
export declare const worldRules: (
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
  { seated }?: WorldRulesOptions
) => Built[];
export default worldRules;
