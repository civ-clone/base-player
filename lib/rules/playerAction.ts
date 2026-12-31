import { endTurnActions, hasNoOtherMandatoryActions } from '../endTurn';
import Action from '@civ-clone/core-player/Rules/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';

/** The one rule for the prefix, however often it's asked for: it switches itself off as it asks. */
export const playerAction = (prefix: string): (() => Action[]) => {
  const endOfTurn: Action = new Action(
    `${prefix}:player/action/end-turn`,
    // `Low` is probably enough in most cases, but just to make sure, it's over 9000
    new Priority(9001),
    // Switched off while it asks, to prevent infinite recursion; only whether there is another is asked
    //  (civ-clone/web-renderer#314).
    new Criterion((player: Player) =>
      hasNoOtherMandatoryActions(player, endOfTurn)
    ),
    new Effect((player: Player) => endTurnActions(player))
  );

  return (): Action[] => [endOfTurn];
};

export default playerAction;
