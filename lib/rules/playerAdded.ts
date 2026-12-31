import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import Added from '@civ-clone/core-player/Rules/Added';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import { emitAdded } from '../events';

export const playerAdded =
  (prefix: string) =>
  (engine: Engine = engineInstance): Added[] =>
    [
      new Added(
        `${prefix}:player/added/emit`,
        new Effect((player: Player): void => {
          emitAdded(player, engine);
        })
      ),
    ];

export default playerAdded;
