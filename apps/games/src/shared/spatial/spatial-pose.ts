import type { Rotation, Vector } from '@dimforge/rapier3d-deterministic-compat';

export const ORIGIN: Vector = { x: 0, y: 0, z: 0 };
export const IDENTITY: Rotation = { x: 0, y: 0, z: 0, w: 1 };

export const conjugate = (q: Rotation): Rotation => ({ x: -q.x, y: -q.y, z: -q.z, w: q.w });

export function multiply(a: Rotation, b: Rotation): Rotation {
  return {
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  };
}

/** Turns a vector by a unit quaternion: q v q*. */
export function rotate(q: Rotation, v: Vector): Vector {
  const r = multiply(multiply(q, { x: v.x, y: v.y, z: v.z, w: 0 }), conjugate(q));
  return { x: r.x, y: r.y, z: r.z };
}

export const add = (a: Vector, b: Vector): Vector => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
export const subtract = (a: Vector, b: Vector): Vector => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
