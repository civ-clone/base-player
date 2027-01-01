"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.worldRules = void 0;
const Built_1 = require("@civ-clone/core-world/Rules/Built");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const PlayerWorld_1 = require("@civ-clone/core-player-world/PlayerWorld");
const seatPlayers_1 = require("./seatPlayers");
/**
 * What every rule set does once a new game's `world` is built, each rule under `prefix`: each player has their own view
 *  of it, they're all seated (`seatPlayers`), and the game starts. It starts whatever happens to the rest, which is
 *  reported: one that never starts can't even be left.
 */
const worldRules = (prefix, { attributes, cityNames, civilizations, clients, engine, leaders, playerWorlds, players, rules, traits, }, { seated } = {}) => [
    new Built_1.default(`${prefix}:world/built/register-player-worlds`, new Effect_1.default((world) => players
        .entries()
        .forEach((player) => playerWorlds.register(new PlayerWorld_1.default(player, world, rules))))),
    new Built_1.default(`${prefix}:world/built/choose-start-tiles`, new Effect_1.default((world) => {
        engine.emit('world:generate-start-tiles');
        // Made a promise of, so that what's thrown at once is caught as well.
        new Promise((resolve) => resolve((0, seatPlayers_1.default)(world, clients, civilizations, leaders, attributes, cityNames, traits, rules)))
            .then(() => seated === null || seated === void 0 ? void 0 : seated(world, clients.entries().map((client) => client.player())))
            .catch((error) => console.error(`${prefix}: not everybody's start went well.`, error))
            .then(() => {
            engine.emit('game:start');
        });
    })),
    new Built_1.default(`${prefix}:world/built/emit`, new Effect_1.default((world) => {
        engine.emit('world:built', world);
    })),
];
exports.worldRules = worldRules;
exports.default = exports.worldRules;
//# sourceMappingURL=worldRules.js.map