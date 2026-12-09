/** W03 mechanism flags, kept apart so the base part type stays small. */
export type W03Fields = {
  /** Loose rope, in px, of a pull-only pulley block. */
  hoistSlack?: number;
  /** Wound torsion spring of a release-latch catapult. */
  catapult?: { torque: number; speed: number };
  /** Maximum spacing, in px, between linked chain beads. */
  chainLink?: number;
};
