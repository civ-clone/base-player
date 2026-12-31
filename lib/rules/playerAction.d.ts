import Action from '@civ-clone/core-player/Rules/Action';
/** The one rule for the prefix, however often it's asked for: it switches itself off as it asks. */
export declare const playerAction: (prefix: string) => () => Action[];
export default playerAction;
