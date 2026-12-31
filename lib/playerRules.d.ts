import { Game } from '@civ-clone/core-game';
import Rule from '@civ-clone/core-rule/Rule';
/** The rules of a player's life that every rule set has, for `game`, each under `prefix`. */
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
  }: Pick<
    Game,
    | 'cities'
    | 'clients'
    | 'currentPlayers'
    | 'engine'
    | 'players'
    | 'playerWorlds'
    | 'rules'
    | 'units'
  >
) => Rule<any, any>[];
export default playerRules;
