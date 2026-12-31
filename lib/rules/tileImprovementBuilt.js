"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tileImprovementBuilt = void 0;
const PlayerRegistry_1 = require("@civ-clone/core-player/PlayerRegistry");
const PlayerWorldRegistry_1 = require("@civ-clone/core-player-world/PlayerWorldRegistry");
const Built_1 = require("@civ-clone/core-tile-improvement/Rules/Built");
const updatePlayerTiles_1 = require("../updatePlayerTiles");
const tileImprovementBuilt = (prefix) => (playerRegistry = PlayerRegistry_1.instance, playerWorldRegistry = PlayerWorldRegistry_1.instance) => [
    new Built_1.default(`${prefix}:tile-improvement/built/update-player-tiles`, (0, updatePlayerTiles_1.default)(playerRegistry, playerWorldRegistry)),
];
exports.tileImprovementBuilt = tileImprovementBuilt;
exports.default = exports.tileImprovementBuilt;
//# sourceMappingURL=tileImprovementBuilt.js.map