import { Engine } from '@civ-clone/core-engine/Engine';
import Added from '@civ-clone/core-player/Rules/Added';
export declare const playerAdded: (
  prefix: string
) => (engine?: Engine) => Added[];
export default playerAdded;
