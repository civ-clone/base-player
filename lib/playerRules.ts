import { Game } from '@civ-clone/core-game';
import IsOut from './IsOut';
import Rule from '@civ-clone/core-rule/Rule';
import cityLost from './rules/cityLost';
import playerAction from './rules/playerAction';
import playerAdded from './rules/playerAdded';
import playerDefeated from './rules/playerDefeated';
import playerTurnStart from './rules/playerTurnStart';
import tileImprovementBuilt from './rules/tileImprovementBuilt';
import tileImprovementPillaged from './rules/tileImprovementPillaged';
import tileImprovementRemoved from './rules/tileImprovementRemoved';
import unitDestroyed from './rules/unitDestroyed';
import unitVisibility from './rules/unitVisibility';
import visibilityChanged from './rules/visibilityChanged';

/** The rules of a player's life that every rule set has, for `game`, each under `prefix`. */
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
    isOut = null,
  }: {
    /** Who's out with the loss of a city or a unit: as `isDefeatedWithFounders` has it, if a rule set doesn't say. */
    isOut?: IsOut | null;
  } = {}
): Rule<any, any>[] => [
  ...cityLost(prefix)(cities, rules, units, clients, players, isOut),
  ...playerAction(prefix)(),
  ...playerAdded(prefix)(engine),
  ...playerDefeated(prefix)(currentPlayers, players, rules, units, engine),
  ...playerTurnStart(prefix)(rules, cities, units),
  ...visibilityChanged(prefix)(engine),
  ...tileImprovementBuilt(prefix)(players, playerWorlds),
  ...tileImprovementPillaged(prefix)(players, playerWorlds),
  ...tileImprovementRemoved(prefix)(players, playerWorlds),
  ...unitDestroyed(prefix)(cities, rules, units, clients, players, isOut),
  ...unitVisibility(prefix)(playerWorlds),
];

export default playerRules;
