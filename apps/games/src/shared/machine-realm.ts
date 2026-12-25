import type { Air } from './machine-air-flows.ts';
import type { Body } from './machine.ts';

/** Metres, y down. The planar world keeps z at 0. */
export type Vec = { x: number; y: number; z: number };
export type Thing = { model: Body };

/**
 * What the W18 family rules ask of a physics world. Planck and Rapier each
 * answer it once, so fire, air and animals follow one set of rules in both.
 */
export type Realm<E extends Thing> = {
  /** Where the body stands, and its centre of mass. */
  at: (e: E) => Vec;
  centre: (e: E) => Vec;
  velocity: (e: E) => Vec;
  mass: (e: E) => number;
  /** A direction of the part itself, turned into the world. */
  axis: (e: E, local: Vec) => Vec;
  /** Turning speed about the part's own axle, in rad/s. */
  spin: (e: E) => number;
  /** Pull of the world, in m/s² down. */
  gravity: () => number;
  /** Moves under forces: neither fixed nor driven. */
  loose: (e: E) => boolean;
  /** Held by a rope, a weld, an axle or a rail. */
  jointed: (e: E) => boolean;
  wake: (e: E) => void;
  force: (e: E, newtons: Vec) => void;
  impulse: (e: E, newtonSeconds: Vec) => void;
  touching: (a: E, b: E) => boolean;
  /** Takes a body out of the run: no contacts, no forces. */
  remove: (e: E) => void;
  /** Push of an air jet along the way `from` was placed, on a target of this mass. */
  blow: (air: Air, from: E, target: E, mass: number) => Vec | undefined;
  /** Whether a loose body landed on `e` faster than `push` m/s since the last call. */
  presses: (e: E, push: number) => () => boolean;
  /** The hardest hit each watched part took in the last step, in N s. */
  strikes: (watched: readonly E[]) => () => ReadonlyMap<E, number>;
};

export const distance = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
