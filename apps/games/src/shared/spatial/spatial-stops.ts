import type { Rotation, UnitImpulseJoint } from '@dimforge/rapier3d-deterministic-compat';
import { effectiveSlide } from '../machine-linear-settings.ts';
import { PPM } from '../machine-physics-scale.ts';
import { PARTS } from '../machine.ts';
import { attachedAxle, type Axle } from './spatial-axle.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { conjugate, multiply } from './spatial-pose.ts';
import { slidePosition } from './spatial-slides.ts';
import type { Rotor } from './spatial-transmission-graph.ts';

/** Room left to move back and ahead, in the axle's own radians or metres. */
type Room = readonly [back: number, ahead: number];
type Stop = { axle: Axle; room: () => Room };

/** The turn about the axle between two poses less than a third of a turn apart, without trigonometry. */
function turnBetween(from: Rotation, to: Rotation) {
  const { z, w } = multiply(conjugate(from), to);
  const s = w < 0 ? -z : z;
  const t = s * s;
  return 2 * s * (1 + t * (1 / 6 + t * (3 / 40 + (t * 15) / 336)));
}

// The catch falls into each tooth the wheel passes counterclockwise, and holds it there.
function ratchet({ body }: SpatialEntry, pitch: number) {
  let last = body.rotation();
  let past = 0;
  return (): Room => {
    const now = body.rotation();
    past += turnBetween(last, now);
    last = now;
    while (past <= -pitch) past += pitch;
    return [Infinity, -past];
  };
}

/** Parts that stop a whole drive: the ends of a rack's rail and the catch of a ratchet. */
export function spatialStops(entries: SpatialEntry[]): Stop[] {
  return entries.flatMap((entry): Stop[] => {
    const { ratchet: pitch, rack, slide } = PARTS[entry.model.kind];
    if (pitch && entry.rotor) return [{ axle: attachedAxle(entry), room: ratchet(entry, pitch) }];
    if (!rack || !slide || !entry.slide) return [];
    const end = effectiveSlide(entry.model, slide).travel / PPM;
    const room = (): Room => {
      const at = slidePosition(entry);
      return [at, end - at];
    };
    return [{ axle: attachedAxle(entry), room }];
  });
}

/** How far the first axle of a drive may still turn either way before one of its stops holds. */
export function driveRoom(component: Rotor[], stops: Stop[]): readonly [number, number] | undefined {
  let [low, high] = [-Infinity, Infinity];
  for (const { id, factor } of component) {
    const stop = stops.find(({ axle }) => axle.id === id);
    if (!stop) continue;
    const [back, ahead] = stop.room();
    low = Math.max(low, factor > 0 ? -back / factor : ahead / factor);
    high = Math.min(high, factor > 0 ? ahead / factor : -back / factor);
  }
  return low === -Infinity && high === Infinity ? undefined : [low, high];
}

// Rapier measures a limit within half a turn, so the frame of the axle follows the wheel.
function follow(joint: UnitImpulseJoint) {
  const base = joint.body1();
  const from = base.rotation();
  const { z, w } = multiply(conjugate(from), joint.body2().rotation());
  const n = Math.hypot(z, w);
  base.setRotation(multiply(from, { x: 0, y: 0, z: z / n, w: w / n }), false);
}

const HALF_TURN = Math.PI;
/** Lets the solver itself stop every wheel of the drive, motors included. */
export function limitDrive(component: Rotor[], [low, high]: readonly [number, number]) {
  for (const { joint, linear, factor } of component) {
    if (linear) continue;
    follow(joint);
    const ends = [low * factor, high * factor].map((a) => Math.max(-HALF_TURN, Math.min(HALF_TURN, a)));
    joint.setLimits(Math.min(...ends), Math.max(...ends));
  }
}

export function freeDrive(component: Rotor[]) {
  for (const { joint, linear } of component) if (!linear) joint.setLimits(-HALF_TURN, HALF_TURN);
}
