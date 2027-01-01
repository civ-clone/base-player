import City from '@civ-clone/core-city/City';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * A rule set's own answer to whether `player` is out of the game now that they've lost `leaving`, a city or a unit. The
 *  game's registries may still have `leaving` when it's asked, so it's to be left out of what they have.
 */
export type IsOut = (player: Player, leaving: City | Unit) => boolean;

export default IsOut;
