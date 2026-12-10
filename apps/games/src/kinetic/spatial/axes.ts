import { Vector3, type Camera } from 'three';
import { toRender, type Axis, type Vec3 } from './types.ts';

const UNIT: Record<Axis, Vec3> = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

/** One arm of the X, Y, Z triad in the view's corner: its screen direction, y down like the canvas. */
export type TriadArm = { axis: Axis; dx: number; dy: number; facing: boolean };

/**
 * Screen directions of the physics axes for the corner triad, longest arm first drawn last.
 * `facing` marks an arm that points toward the viewer, drawn solid; the others are drawn faded.
 */
export function axisTriad(camera: Camera, length: number): TriadArm[] {
  camera.updateMatrixWorld();
  const toView = camera.matrixWorldInverse;
  const arms = (Object.keys(UNIT) as Axis[]).map((axis) => {
    const v = new Vector3(...toRender(UNIT[axis])).transformDirection(toView);
    return { axis, dx: v.x * length, dy: -v.y * length, facing: v.z > 0 };
  });
  return arms.toSorted((a, b) => Number(a.facing) - Number(b.facing));
}

/** Labelled marks on the floor grid every `every` units between `from` and `to`. */
export function floorMarks(from: number, to: number, every: number): number[] {
  if (!(every > 0) || to < from) return [];
  const marks: number[] = [];
  for (let value = Math.ceil(from / every) * every; value <= to && marks.length < 200; value += every)
    marks.push(value || 0);
  return marks;
}

/** Spacing of the labelled marks that keeps them at least `minPixels` apart at the current zoom. */
export function markSpacing(scale: number, minPixels = 80): number {
  const raw = minPixels / Math.max(scale, 1e-6);
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((m) => m * power).find((step) => step >= raw) ?? 10 * power;
}
