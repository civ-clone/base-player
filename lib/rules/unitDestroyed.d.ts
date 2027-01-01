import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { PlayerRegistry } from '@civ-clone/core-player/PlayerRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import IsOut from '../IsOut';
export declare const unitDestroyed: (
  prefix: string
) => (
  cityRegistry?: CityRegistry,
  ruleRegistry?: RuleRegistry,
  unitRegistry?: UnitRegistry,
  clientRegistry?: ClientRegistry,
  playerRegistry?: PlayerRegistry,
  isOut?: IsOut | null
) => Destroyed[];
export default unitDestroyed;
