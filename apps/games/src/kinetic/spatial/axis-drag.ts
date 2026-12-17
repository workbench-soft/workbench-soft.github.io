import { Vector3, type Ray } from 'three';
import type { Part } from '../../shared/machine.ts';
import type { Axis, Vec3 } from './types.ts';

const INDEX = { x: 0, y: 1, z: 2 } as const;
export type AxisDrag = { axis: Axis; start: number };

/** Closest point on the world axis to the pointer ray, in physics coordinates. */
export function axisParameter(center: Vec3, axis: Axis, ray: Ray): number | null {
  const index = INDEX[axis];
  const a = ray.direction.getComponent(index);
  const denominator = 1 - a * a;
  if (denominator < 0.04) return null;
  const w = ray.origin.clone().sub(new Vector3(...center));
  return (w.getComponent(index) - a * w.dot(ray.direction)) / denominator;
}

/** Only the grabbed coordinate moves; the click offset avoids a jump at drag start. */
export function axisMovedPart(base: Part, drag: AxisDrag, ray: Ray, step: number): Part | null {
  const center = [base.x, base.y, base.z ?? 0] as const;
  const next = axisParameter(center, drag.axis, ray);
  if (next === null) return null;
  const delta = next - drag.start;
  if (Math.abs(delta) < 1e-6) return base;
  const value = center[INDEX[drag.axis]] + delta;
  return { ...base, [drag.axis]: step ? Math.round(value / step) * step : value };
}
