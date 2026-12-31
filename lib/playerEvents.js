"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.playerTurnEvents = void 0;
const turns_1 = require("./turns");
/**
 * What a game's engine is told of as each player's turn ends and starts, as [event, handler] pairs. A rule set listens
 *  for them ahead of what starts the turn itself (`startTurn`), as events are heard in the order they're listened for.
 */
const playerTurnEvents = ({ clients, currentPlayers, engine, rules, }) => [
    [
        'player:turn-end',
        (player) => (0, turns_1.endPlayerTurn)(player, currentPlayers, rules, engine),
    ],
    [
        'player:turn-start',
        (player) => (0, turns_1.startPlayerTurn)(player, clients, engine, rules),
    ],
];
exports.playerTurnEvents = playerTurnEvents;
exports.default = exports.playerTurnEvents;
//# sourceMappingURL=playerEvents.js.map