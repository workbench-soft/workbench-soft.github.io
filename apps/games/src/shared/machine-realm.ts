import type { Air } from './machine-air-flows.ts';
import type { Body, Kind } from './machine.ts';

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
  /** Angle turned about that axle since this call, in radians; ask once per tick. */
  turned: (e: E) => () => number;
  /** Which way the part heads along the ground: its length, level. An axle keeps the way it was placed. */
  ahead: (e: E) => Vec;
  /** Pull of the world, in m/s² down. */
  gravity: () => number;
  /** Moves under forces: neither fixed nor driven. */
  loose: (e: E) => boolean;
  /** Turns on its own axle. */
  axled: (e: E) => boolean;
  /** Held by a rope, a weld, an axle or a rail. */
  jointed: (e: E) => boolean;
  wake: (e: E) => void;
  force: (e: E, newtons: Vec) => void;
  impulse: (e: E, newtonSeconds: Vec) => void;
  setVelocity: (e: E, v: Vec) => void;
  touching: (a: E, b: E) => boolean;
  /** Whether a straight line between two parts crosses no fixed solid body. */
  sees: (from: E, to: E) => boolean;
  /** Calls `meet` when a part of one group first touches one of the other; run the result once per tick. */
  onMeet: (some: readonly E[], others: readonly E[], meet: (a: E, b: E) => void) => () => void;
  /** Keeps a creature from tipping over, and turns it to face a way along the ground. */
  stand: (e: E) => void;
  face: (e: E, way: Vec) => void;
  /** Switches the motor of an axle. */
  drive: (e: E, on: boolean) => void;
  /** The ropes on a part: how fast the other end moves, in m/s, and whether the rope is taut. */
  tugs: (e: E) => { rope: unknown; speed: number; taut: boolean }[];
  /** Opens a part: it stops blocking bodies and sight. */
  open: (e: E) => void;
  /** Takes a body out of the run: no contacts, no forces. */
  remove: (e: E) => void;
  /** Takes a popped body out of sight as well. */
  vanish: (e: E) => void;
  /** Turns a fragile part into falling shards. */
  shatter: (e: E) => void;
  /** Cuts the ropes within `reach` px of a part, or those tied to it; returns the parts they held. */
  cutRopes: (e: E, reach?: number) => Thing[];
  /** Push of an air jet along the way `from` was placed, on a target of this mass. */
  blow: (air: Air, from: E, target: E, mass: number) => Vec | undefined;
  /** Force of a flow from any point along a level or tilted way, for a target that already moves at `speed` along it. */
  flow: (air: Air, origin: Vec, dir: Vec, target: E, speed: number) => Vec | undefined;
  /** Whether a loose body landed on `e` faster than `push` m/s since the last call. */
  presses: (e: E, push: number) => () => boolean;
  /** Calls `press` at each such landing; run the result once per tick. */
  onPress: (e: E, push: number, press: () => void) => () => void;
  /** Whether two bodies press on each other after the last step. */
  leans: (a: E, b: E) => boolean;
  /** Puts a run-only body into the world and the live parts, `offset` px from the centre of its parent. */
  spawn: (parent: E, id: string, kind: Kind, offset: Vec, velocity: Vec) => void;
  /** The hardest hit each watched part took in the last step, in N s. */
  strikes: (watched: readonly E[]) => () => ReadonlyMap<E, number>;
};

/** Distance from `p` to the segment a..b. */
export function segmentDistance(p: Vec, a: Vec, b: Vec) {
  const d = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
  const along = (p.x - a.x) * d.x + (p.y - a.y) * d.y + (p.z - a.z) * d.z;
  const t = Math.max(0, Math.min(1, along / (d.x * d.x + d.y * d.y + d.z * d.z || 1)));
  return Math.hypot(p.x - a.x - t * d.x, p.y - a.y - t * d.y, p.z - a.z - t * d.z);
}

export const distance = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
