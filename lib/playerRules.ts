import { Game } from '@civ-clone/core-game';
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
  >
): Rule<any, any>[] => [
  ...cityLost(prefix)(cities, rules, units, clients, players),
  ...playerAction(prefix)(),
  ...playerAdded(prefix)(engine),
  ...playerDefeated(prefix)(currentPlayers, players, rules, units, engine),
  ...playerTurnStart(prefix)(rules, cities, units),
  ...visibilityChanged(prefix)(engine),
  ...tileImprovementBuilt(prefix)(players, playerWorlds),
  ...tileImprovementPillaged(prefix)(players, playerWorlds),
  ...tileImprovementRemoved(prefix)(players, playerWorlds),
  ...unitDestroyed(prefix)(cities, rules, units, clients, players),
  ...unitVisibility(prefix)(playerWorlds),
];

export default playerRules;
