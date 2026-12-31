import {
  PlayerWorldRegistry,
  instance as playerWorldRegistryInstance,
} from '@civ-clone/core-player-world/PlayerWorldRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Visibility from '@civ-clone/core-unit/Rules/Visibility';
import revealTile from '../revealTile';

export const unitVisibility =
  (prefix: string) =>
  (
    playerWorldRegistry: PlayerWorldRegistry = playerWorldRegistryInstance
  ): Visibility[] =>
    [
      new Visibility(
        `${prefix}:unit/visibility/reveal-tile`,
        new Effect((tile: Tile, player: Player): void =>
          revealTile(tile, player, playerWorldRegistry)
        )
      ),
    ];

export default unitVisibility;
