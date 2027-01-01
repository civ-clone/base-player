import { Game } from '@civ-clone/core-game';
import IsOut from './IsOut';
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
  >,
  {
    isOut,
  }?: {
    /** Who's out with the loss of a city or a unit: as `isDefeatedWithFounders` has it, if a rule set doesn't say. */
    isOut?: IsOut | null | undefined;
  }
) => Rule<any, any>[];
export default playerRules;
