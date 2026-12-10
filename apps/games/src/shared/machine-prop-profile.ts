// G04 behaviour of pipes, containers, special balls and fragile targets.
export type PropProfile =
  /** A pipe channel; `flow` pushes bodies inside along +x of the part, in m/s². */
  | { mode: 'pipe'; flow?: number }
  /** A catch container; the fill goal counts bodies inside its box. */
  | { mode: 'container' }
  /** A ball with its own gravity scale and a speed gain per bounce, up to `top` m/s. */
  | { mode: 'ball'; gravity?: number; boost?: number; top?: number }
  /** Turns each rebound by a hashed angle within ±spread radians. */
  | { mode: 'scatter'; spread: number }
  /** Breaks above `impulse` N·s, marks `broken` and drops away. */
  | { mode: 'fragile'; impulse: number };

export type PropMode = PropProfile['mode'];
