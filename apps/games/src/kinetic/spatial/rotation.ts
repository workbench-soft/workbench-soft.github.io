import { Euler, Quaternion } from 'three';
import type { Axis, Quat } from './types.ts';

export const STEP_DEGREES = 15;
const RAD = Math.PI / 180;
/** Yaw turns around the vertical axis first, then pitch around X, then roll around Z. */
const ORDER = 'YXZ';

/** Degrees, each in (-180, 180]. */
export type Angles = { yaw: number; pitch: number; roll: number };
/** The inspector field each key and gizmo ring turns: R about X, T about Y, Y about Z. */
export const ANGLE_OF: Record<Axis, keyof Angles> = { x: 'pitch', y: 'yaw', z: 'roll' };

export const wrap = (degrees: number) => {
  const turned = ((((degrees + 180) % 360) + 360) % 360) - 180;
  return turned === -180 ? 180 : turned;
};
const clean = (degrees: number) => Math.round(wrap(degrees) * 1e6) / 1e6 || 0;

/** Canonical form with w ≥ 0, so equal rotations compare equal in tests and diffs. */
function tuple(q: Quaternion): Quat {
  const sign = q.w < 0 ? -1 : 1;
  return [q.x * sign || 0, q.y * sign || 0, q.z * sign || 0, q.w * sign];
}

export function toAngles(q: Quat): Angles {
  const e = new Euler().setFromQuaternion(new Quaternion(...q).normalize(), ORDER);
  return { yaw: clean(e.y / RAD), pitch: clean(e.x / RAD), roll: clean(e.z / RAD) };
}

export function fromAngles({ yaw, pitch, roll }: Angles): Quat {
  return tuple(new Quaternion().setFromEuler(new Euler(pitch * RAD, yaw * RAD, roll * RAD, ORDER)));
}

const stepped = (degrees: number) => wrap(Math.round(degrees / STEP_DEGREES) * STEP_DEGREES);

export const snapQuat = (q: Quat): Quat => {
  const a = toAngles(q);
  return fromAngles({ yaw: stepped(a.yaw), pitch: stepped(a.pitch), roll: stepped(a.roll) });
};

/** Adds `degrees` to the angle of an axis; without `free` the result lands on the 15° grid. */
export function turn(q: Quat, axis: Axis, degrees: number, free = false): Quat {
  const angles = toAngles(q);
  const field = ANGLE_OF[axis];
  const next = angles[field] + degrees;
  angles[field] = free ? wrap(next) : stepped(next);
  return fromAngles(angles);
}

/** Planar angle `a` (radians, around the board's normal) as a spatial rotation, as S3D01 migrates it. */
export const fromPlanar = (a: number): Quat => tuple(new Quaternion(0, 0, Math.sin(a / 2), Math.cos(a / 2)));
