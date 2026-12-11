import type { Quat } from './machine-space.ts';

// Vector helpers and the frame of one straight run of a spatial tunnel, in the physics frame:
// x right, y down, z toward the camera.
export type V3 = readonly [number, number, number];

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const length = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3): V3 => scale(a, 1 / length(a));

/**
 * `u` runs along the path. `left` matches the planar left wall (`uy, -ux`) for a run in the drawing
 * plane and points up for a run into depth. `top` points toward the camera for a run in the drawing
 * plane. A box posed by `q` has its x along `u`, its y along `-left` and its z along `top`.
 */
export type Frame = { u: V3; left: V3; top: V3; q: Quat };

export function frameOf(direction: V3): Frame {
  const u = unit(direction);
  let left: V3;
  let top: V3;
  if (Math.abs(u[2]) < 0.9) {
    top = unit(sub([0, 0, 1], scale(u, u[2])));
    left = cross(u, top);
  } else {
    left = unit(sub([0, -1, 0], scale(u, -u[1])));
    top = cross(left, u);
  }
  return { u, left, top, q: basisQuat(u, scale(left, -1), top) };
}

/** The rotation whose columns are the given orthonormal, right-handed axes. */
export function basisQuat(x: V3, y: V3, z: V3): Quat {
  const [m00, m10, m20] = x;
  const [m01, m11, m21] = y;
  const [m02, m12, m22] = z;
  const trace = m00 + m11 + m22;
  let q: [number, number, number, number];
  if (trace > 0) {
    const s = 0.5 / Math.sqrt(trace + 1);
    q = [(m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s];
  } else if (m00 > m11 && m00 > m22) {
    const s = 2 * Math.sqrt(1 + m00 - m11 - m22);
    q = [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s];
  } else if (m11 > m22) {
    const s = 2 * Math.sqrt(1 + m11 - m00 - m22);
    q = [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s];
  } else {
    const s = 2 * Math.sqrt(1 + m22 - m00 - m11);
    q = [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s];
  }
  if (q[3] < 0) q = [-q[0], -q[1], -q[2], -q[3]];
  return q.map((n) => Math.round(n * 1e9) / 1e9) as unknown as Quat;
}

/** Hamilton product: first `b`, then `a`. */
export function mulQuat(a: Quat, b: Quat): Quat {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
}

/** Turns a vector by a unit quaternion. */
export function turn([x, y, z, w]: Quat, v: V3): V3 {
  const t = scale(cross([x, y, z], v), 2);
  return add(add(v, scale(t, w)), cross([x, y, z], t));
}
