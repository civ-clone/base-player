import { PlayerWorldRegistry } from '@civ-clone/core-player-world/PlayerWorldRegistry';
import Visibility from '@civ-clone/core-unit/Rules/Visibility';
export declare const unitVisibility: (
  prefix: string
) => (playerWorldRegistry?: PlayerWorldRegistry) => Visibility[];
export default unitVisibility;
