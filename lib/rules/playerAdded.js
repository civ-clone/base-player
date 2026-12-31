"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.playerAdded = void 0;
const Engine_1 = require("@civ-clone/core-engine/Engine");
const Added_1 = require("@civ-clone/core-player/Rules/Added");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const events_1 = require("../events");
const playerAdded = (prefix) => (engine = Engine_1.instance) => [
    new Added_1.default(`${prefix}:player/added/emit`, new Effect_1.default((player) => {
        (0, events_1.emitAdded)(player, engine);
    })),
];
exports.playerAdded = playerAdded;
exports.default = exports.playerAdded;
//# sourceMappingURL=playerAdded.js.map