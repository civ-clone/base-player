"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.playerRules = void 0;
const defeat_1 = require("./defeat");
const events_1 = require("./events");
const endTurn_1 = require("./endTurn");
const leaveGame_1 = require("./leaveGame");
const Action_1 = require("@civ-clone/core-player/Rules/Action");
const Added_1 = require("@civ-clone/core-player/Rules/Added");
const Built_1 = require("@civ-clone/core-tile-improvement/Rules/Built");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Defeated_1 = require("@civ-clone/core-player/Rules/Defeated");
const Destroyed_1 = require("@civ-clone/core-unit/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Lost_1 = require("@civ-clone/core-city/Rules/Lost");
const Pillaged_1 = require("@civ-clone/core-tile-improvement/Rules/Pillaged");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const Removed_1 = require("@civ-clone/core-tile-improvement/Rules/Removed");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const Visibility_1 = require("@civ-clone/core-unit/Rules/Visibility");
const VisibilityChanged_1 = require("@civ-clone/core-player-world/Rules/Player/VisibilityChanged");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isDefeatedWithFounders_1 = require("./isDefeatedWithFounders");
const processCityYields_1 = require("./processCityYields");
const resetUnits_1 = require("./resetUnits");
const revealTile_1 = require("./revealTile");
const updatePlayerTiles_1 = require("./updatePlayerTiles");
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
const playerRules = (prefix, { cities, clients, currentPlayers, engine, players, playerWorlds, rules, units, }, yields) => {
    const endOfTurn = new Action_1.default(`${prefix}:player/action/end-turn`, 
    // `Low` is probably enough in most cases, but just to make sure, it's over 9000
    new Priority_1.default(9001), 
    // Switched off while it asks, to prevent infinite recursion; only whether there is another is asked
    //  (civ-clone/web-renderer#1081).
    new Criterion_1.default((player) => (0, endTurn_1.hasNoOtherMandatoryActions)(player, endOfTurn)), new Effect_1.default((player) => (0, endTurn_1.endTurnActions)(player)));
    return [
        // Once for each loss, as the player who held the city: a size 1 city razed in its capture is the old owner's loss
        //  alone, never the capturer's (civ-clone/web-renderer#627).
        new Lost_1.default(`${prefix}:city/lost/defeat-when-last-city`, new Criterion_1.default((city, player) => !(0, isBarbarian_1.default)(player)), new Criterion_1.default((city, player) => (0, isDefeatedWithFounders_1.default)(player, cities, units, clients, city)), 
        // `defeat` passes over a player already out: a lost city's units are disbanded, and when it was the player's
        //  last, the first of those to go can be what defeats them (civ-clone/web-renderer#600).
        new Effect_1.default((city, player, by) => (0, defeat_1.defeat)(player, by, players, rules))),
        endOfTurn,
        new Added_1.default(`${prefix}:player/added/emit`, new Effect_1.default((player) => {
            (0, events_1.emitAdded)(player, engine);
        })),
        new Defeated_1.default(`${prefix}:player/defeated/remove-current-player`, new Criterion_1.default((player) => (0, leaveGame_1.isStillToMove)(player, currentPlayers)), new Effect_1.default((player) => (0, leaveGame_1.stopMoving)(player, currentPlayers))),
        new Defeated_1.default(`${prefix}:player/defeated/unregister`, new Criterion_1.default((player) => (0, leaveGame_1.isInGame)(player, players)), new Effect_1.default((player) => (0, leaveGame_1.leaveGame)(player, players))),
        new Defeated_1.default(`${prefix}:player/defeated/destroy-units`, new Effect_1.default((player, by) => (0, defeat_1.destroyUnits)(player, by, rules, units))),
        new Defeated_1.default(`${prefix}:player/defeated/emit`, new Effect_1.default((player, by) => {
            (0, events_1.emitDefeated)(player, by, engine);
        })),
        new TurnStart_1.default(`${prefix}:player/turn-start/process-city-yields`, new High_1.default(), 
        // Once a city is gone, none of the rest of its yields are processed: one that starves away on its food completes
        //  nothing on its shields (civ-clone/web-renderer#975).
        new Effect_1.default((player) => {
            (0, processCityYields_1.default)(player, yields, cities, rules);
        })),
        new TurnStart_1.default(`${prefix}:player/turn-start/reset-units`, new Effect_1.default((player) => (0, resetUnits_1.default)(player, units))),
        new VisibilityChanged_1.default(`${prefix}:player/visibility-changed/emit`, new Effect_1.default((tile, player) => {
            (0, events_1.emitVisibilityChanged)(tile, player, engine);
        })),
        // Each player who knows the tile sees its yields change.
        new Built_1.default(`${prefix}:tile-improvement/built/update-player-tiles`, (0, updatePlayerTiles_1.default)(players, playerWorlds)),
        new Pillaged_1.default(`${prefix}:tile-improvement/pillaged/update-player-tiles`, (0, updatePlayerTiles_1.default)(players, playerWorlds)),
        new Removed_1.default(`${prefix}:tile-improvement/removed/update-player-tiles`, (0, updatePlayerTiles_1.default)(players, playerWorlds)),
        new Destroyed_1.default(`${prefix}:unit/destroyed/defeat-when-no-cities`, new Criterion_1.default((unit) => !(0, isBarbarian_1.default)(unit.player())), new Criterion_1.default((unit) => (0, isDefeatedWithFounders_1.default)(unit.player(), cities, units, clients, unit, true)), 
        // Whether they're already out is `defeat`'s to say, not a `Criterion`'s: every `Criterion` is evaluated before any
        //  `Effect` runs, and an earlier `Effect` can be what defeats the player (civ-clone/web-renderer#600).
        new Effect_1.default((unit, by) => {
            (0, defeat_1.defeat)(unit.player(), by, players, rules);
        })),
        new Visibility_1.default(`${prefix}:unit/visibility/reveal-tile`, new Effect_1.default((tile, player) => (0, revealTile_1.default)(tile, player, playerWorlds))),
    ];
};
exports.playerRules = playerRules;
exports.default = exports.playerRules;
//# sourceMappingURL=playerRules.js.map