import { Engine } from '@civ-clone/core-engine/Engine';
import VisibilityChanged from '@civ-clone/core-player-world/Rules/Player/VisibilityChanged';
export declare const visibilityChanged: (
  prefix: string
) => (engine?: Engine) => VisibilityChanged[];
export default visibilityChanged;
