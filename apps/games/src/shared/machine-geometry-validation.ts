import { fixtureBounds } from './machine-compound-geometry.ts';
import type { PartSpec } from './machine-materials.ts';

export function geometryError(spec: PartSpec) {
  const { fixtures, massOffsetX } = spec;
  if (
    massOffsetX !== undefined &&
    (!Number.isFinite(massOffsetX) ||
      Math.abs(massOffsetX) >= spec.w / 2 ||
      spec.fixed ||
      spec.transmission ||
      spec.motor !== undefined ||
      fixtures)
  )
    return 'massOffsetX';
  if (spec.oneWay && (!spec.fixed || spec.round || fixtures || spec.motor !== undefined)) return 'one-way guide';
  if (spec.compliant) {
    const { frequency, damping, travel } = spec.compliant;
    if (
      spec.fixed ||
      spec.transmission ||
      spec.slide ||
      spec.pivot ||
      !Number.isFinite(frequency) ||
      frequency < 0.5 ||
      frequency > 12 ||
      !Number.isFinite(damping) ||
      damping < 0 ||
      damping > 1 ||
      !Number.isFinite(travel) ||
      travel < 4 ||
      travel > 60
    )
      return 'compliant travel';
  }
  if (!fixtures) return undefined;
  if (fixtures.length < 2 || fixtures.length > 12 || spec.round) return 'compound fixture count or shape';
  for (const box of fixtures) {
    const { x, y, w, h, angle } = box;
    const bounds = fixtureBounds(box);
    if (
      ![x, y, w, h, angle].every(Number.isFinite) ||
      w < 1 ||
      h < 1 ||
      Math.abs(x) + bounds.x > spec.w / 2 + 1e-6 ||
      Math.abs(y) + bounds.y > spec.h / 2 + 1e-6
    )
      return 'compound fixture bounds';
  }
  return undefined;
}
