import {
  PlayerRegistry,
  instance as playerRegistryInstance,
} from '@civ-clone/core-player/PlayerRegistry';
import {
  PlayerWorldRegistry,
  instance as playerWorldRegistryInstance,
} from '@civ-clone/core-player-world/PlayerWorldRegistry';
import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import updatePlayerTiles from '../updatePlayerTiles';

export const tileImprovementBuilt =
  (prefix: string) =>
  (
    playerRegistry: PlayerRegistry = playerRegistryInstance,
    playerWorldRegistry: PlayerWorldRegistry = playerWorldRegistryInstance
  ): Built[] =>
    [
      new Built(
        `${prefix}:tile-improvement/built/update-player-tiles`,
        updatePlayerTiles(playerRegistry, playerWorldRegistry)
      ),
    ];

export default tileImprovementBuilt;
