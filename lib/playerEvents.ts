import { endPlayerTurn, startPlayerTurn } from './turns';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';

/**
 * What a game's engine is told of as each player's turn ends and starts, as [event, handler] pairs. A rule set listens
 *  for them ahead of what starts the turn itself (`startTurn`), as events are heard in the order they're listened for.
 */
export const playerTurnEvents = ({
  clients,
  currentPlayers,
  engine,
  rules,
}: Pick<Game, 'clients' | 'currentPlayers' | 'engine' | 'rules'>): [
  string,
  (player: Player) => void
][] => [
  [
    'player:turn-end',
    (player: Player): void =>
      endPlayerTurn(player, currentPlayers, rules, engine),
  ],
  [
    'player:turn-start',
    (player: Player): void => startPlayerTurn(player, clients, engine, rules),
  ],
];

export default playerTurnEvents;
