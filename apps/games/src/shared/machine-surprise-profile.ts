// G11 behaviour of toys and surprise mechanisms. Lengths are px, speeds m/s.
export type SurpriseProfile =
  /** Cuts each rope within `reach` once, on HIGH or when a moving part presses it; pops a balloon there. */
  | { mode: 'scissors'; reach: number }
  /** Pops a balloon that touches it. */
  | { mode: 'needle' }
  /** A belt axle: after `turns` turns it throws what is within `reach`, sideways or up, at `kick` m/s. */
  | { mode: 'box'; aim: 'side' | 'up'; turns: number; reach: number; kick: number }
  /** Drives at `speed` for `ticks` fixed ticks, then stops. */
  | { mode: 'windup'; ticks: number; speed: number }
  /** Whistles after `ticks` ticks over a flame within `reach` below it. */
  | { mode: 'kettle'; ticks: number; reach: number };

export type SurpriseMode = SurpriseProfile['mode'];
