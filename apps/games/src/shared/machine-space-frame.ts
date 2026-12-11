import { quatFromAngle } from './machine-space.ts';
import type { Body } from './machine.ts';

/** Run frame pose: id, x, y, angle, then for a spatial part z in 1/16 px and the quaternion in int16. */
export type FramePose = [id: string, x: number, y: number, a: number, ...spatial: number[]];
export const DEPTH_STEPS = 16;
export const QUAT_STEPS = 32767;

/** Planar parts carry no z or q, so their frames keep the old four fields. */
export function spatialPoseTail(body: Body): number[] {
  if (body.z === undefined && !body.q) return [];
  const q = body.q ?? quatFromAngle(body.a);
  return [Math.round((body.z ?? 0) * DEPTH_STEPS), ...q.map((c) => Math.round(c * QUAT_STEPS))];
}

export type ReadPose = { x: number; y: number; a: number; z?: number; q?: [number, number, number, number] };

export function readFramePose([, x, y, a, z, qx, qy, qz, qw]: FramePose): ReadPose {
  if (z === undefined || qw === undefined) return { x, y, a };
  const q = [qx!, qy!, qz!, qw].map((c) => c / QUAT_STEPS);
  const norm = Math.hypot(...q) || 1;
  return { x, y, a, z: z / DEPTH_STEPS, q: q.map((c) => c / norm) as ReadPose['q'] };
}
