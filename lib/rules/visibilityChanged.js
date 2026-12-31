"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.visibilityChanged = void 0;
const Engine_1 = require("@civ-clone/core-engine/Engine");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const VisibilityChanged_1 = require("@civ-clone/core-player-world/Rules/Player/VisibilityChanged");
const events_1 = require("../events");
const visibilityChanged = (prefix) => (engine = Engine_1.instance) => [
    new VisibilityChanged_1.default(`${prefix}:player/visibility-changed/emit`, new Effect_1.default((tile, player) => {
        (0, events_1.emitVisibilityChanged)(tile, player, engine);
    })),
];
exports.visibilityChanged = visibilityChanged;
exports.default = exports.visibilityChanged;
//# sourceMappingURL=visibilityChanged.js.map