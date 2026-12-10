import { Quaternion, Vector3 } from 'three';
import { WORLD } from '../../shared/machine.ts';
import { fromAngles, STEP_DEGREES, toAngles, wrap, type Angles } from './rotation.ts';
import { SPATIAL_DEPTH, type Quat } from './types.ts';

export const POSE_FIELDS = ['x', 'y', 'z', 'yaw', 'pitch', 'roll'] as const;
export type PoseField = (typeof POSE_FIELDS)[number];
export type Pose = { x: number; y: number; z: number; q: Quat };
export type FieldResult = { pose: Pose } | { error: 'number' } | { error: 'range'; min: number; max: number };

const isAngle = (field: PoseField): field is keyof Angles => field === 'yaw' || field === 'pitch' || field === 'roll';
const limit = (field: 'x' | 'y' | 'z') => (field === 'z' ? SPATIAL_DEPTH : WORLD);

export function readField(pose: Pose, field: PoseField): number {
  const value = isAngle(field) ? toAngles(pose.q)[field] : pose[field];
  return Math.round(value * 10) / 10;
}

/** Exact entry from the inspector; a comma works as the decimal mark, as people type it. */
export function writeField(pose: Pose, field: PoseField, raw: string): FieldResult {
  const text = raw.trim().replace(',', '.');
  const value = Number(text);
  if (!text || !Number.isFinite(value)) return { error: 'number' };
  if (isAngle(field)) return { pose: { ...pose, q: fromAngles({ ...toAngles(pose.q), [field]: wrap(value) }) } };
  const max = limit(field);
  if (Math.abs(value) > max) return { error: 'range', min: -max, max };
  return { pose: { ...pose, [field]: value } };
}

/** Arrow key on a field: positions move by the grid step, angles by 15°. */
export function stepField(pose: Pose, field: PoseField, sign: 1 | -1, gridStep: number): FieldResult {
  const by = isAngle(field) ? STEP_DEGREES : Math.max(1, gridStep);
  return writeField(pose, field, String(readField(pose, field) + sign * by));
}

/** Compass point a part faces: 0 north (away from the camera, -z), 2 east (+x), then clockwise. */
export function facing(q: Quat): number {
  const ahead = new Vector3(1, 0, 0).applyQuaternion(new Quaternion(...q));
  if (Math.hypot(ahead.x, ahead.z) < 1e-6) return -1;
  const degrees = (Math.atan2(ahead.x, -ahead.z) * 180) / Math.PI;
  return (Math.round(degrees / 45) + 8) % 8;
}

/** Height above the floor for people; physics y grows downward. */
export const heightOf = (pose: Pose, floorY: number) => Math.round(floorY - pose.y);
