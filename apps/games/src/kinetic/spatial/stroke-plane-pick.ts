import type { V3 } from '../../shared/machine-tunnel-frame.ts';
import { snapToGrid } from './snap.ts';
import { appendStrokeNode, type StrokeDraft, type StrokePlane } from './stroke-draft.ts';

type Vector = Readonly<{ x: number; y: number; z: number }>;
/** Compatible with the physics-frame ray returned by pointerRay. */
export type StrokeRay = Readonly<{ origin: Vector; direction: Vector }>;
const NORMAL_AXIS: Record<StrokePlane, 0 | 1 | 2> = { xy: 2, xz: 1, yz: 0 };
const PARALLEL_EPSILON = 1e-7;
const coordinates = ({ x, y, z }: Vector): V3 => [x, y, z];

/** Pick only the explicit work plane, without inventing a depth for a grazing ray. */
export function pickStrokePlane(plane: StrokeDraft['plane'], ray: StrokeRay, gridStep = 0): V3 | undefined {
  const origin = coordinates(ray.origin);
  const direction = coordinates(ray.direction);
  const axis = NORMAL_AXIS[plane.axes];
  const fixed = plane.anchor[axis];
  const length = Math.hypot(...direction);
  if (
    !origin.every(Number.isFinite) ||
    !Number.isFinite(fixed) ||
    !Number.isFinite(length) ||
    length === 0 ||
    Math.abs(direction[axis]) / length <= PARALLEL_EPSILON ||
    !Number.isFinite(gridStep) ||
    gridStep < 0
  )
    return undefined;
  const t = (fixed - origin[axis]) / direction[axis];
  if (!Number.isFinite(t) || t < 0) return undefined;
  const point: V3 = [origin[0] + direction[0] * t, origin[1] + direction[1] * t, origin[2] + direction[2] * t];
  if (!point.every(Number.isFinite)) return undefined;
  const result: [number, number, number] = [...snapToGrid(point, gridStep)];
  result[axis] = fixed;
  return result.every(Number.isFinite) ? result : undefined;
}

/** Commit the same picked point that the draft preview can display. */
export function appendStrokeNodeFromRay(draft: StrokeDraft, ray: StrokeRay, gridStep = 0): StrokeDraft | undefined {
  const point = pickStrokePlane(draft.plane, ray, gridStep);
  return point ? appendStrokeNode(draft, point) : undefined;
}
