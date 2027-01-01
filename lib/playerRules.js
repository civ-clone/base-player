"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.playerRules = void 0;
const cityLost_1 = require("./rules/cityLost");
const playerAction_1 = require("./rules/playerAction");
const playerAdded_1 = require("./rules/playerAdded");
const playerDefeated_1 = require("./rules/playerDefeated");
const playerTurnStart_1 = require("./rules/playerTurnStart");
const tileImprovementBuilt_1 = require("./rules/tileImprovementBuilt");
const tileImprovementPillaged_1 = require("./rules/tileImprovementPillaged");
const tileImprovementRemoved_1 = require("./rules/tileImprovementRemoved");
const unitDestroyed_1 = require("./rules/unitDestroyed");
const unitVisibility_1 = require("./rules/unitVisibility");
const visibilityChanged_1 = require("./rules/visibilityChanged");
/** The rules of a player's life that every rule set has, for `game`, each under `prefix`. */
const playerRules = (prefix, { cities, clients, currentPlayers, engine, players, playerWorlds, rules, units, }, { isOut = null, } = {}) => [
    ...(0, cityLost_1.default)(prefix)(cities, rules, units, clients, players, isOut),
    ...(0, playerAction_1.default)(prefix)(),
    ...(0, playerAdded_1.default)(prefix)(engine),
    ...(0, playerDefeated_1.default)(prefix)(currentPlayers, players, rules, units, engine),
    ...(0, playerTurnStart_1.default)(prefix)(rules, cities, units),
    ...(0, visibilityChanged_1.default)(prefix)(engine),
    ...(0, tileImprovementBuilt_1.default)(prefix)(players, playerWorlds),
    ...(0, tileImprovementPillaged_1.default)(prefix)(players, playerWorlds),
    ...(0, tileImprovementRemoved_1.default)(prefix)(players, playerWorlds),
    ...(0, unitDestroyed_1.default)(prefix)(cities, rules, units, clients, players, isOut),
    ...(0, unitVisibility_1.default)(prefix)(playerWorlds),
];
exports.playerRules = playerRules;
exports.default = exports.playerRules;
//# sourceMappingURL=playerRules.js.map