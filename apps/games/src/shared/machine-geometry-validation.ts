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
  if (spec.pivotTravel) {
    const { min, max } = spec.pivotTravel;
    if (
      !spec.pivot ||
      spec.pivotLimit !== undefined ||
      !Number.isFinite(min) ||
      !Number.isFinite(max) ||
      min < -Math.PI ||
      max > Math.PI ||
      min > 0 ||
      max < 0 ||
      min >= max
    )
      return 'pivot travel';
  }
  if (
    spec.ratchet !== undefined &&
    (spec.transmission !== 'belt' ||
      spec.drive !== undefined ||
      !Number.isFinite(spec.ratchet) ||
      spec.ratchet < Math.PI / 180 ||
      spec.ratchet > Math.PI / 2)
  )
    return 'ratchet pitch';
  if (
    spec.rockAngle !== undefined &&
    (spec.signal !== 'sensor' ||
      !spec.pivotTravel ||
      spec.sensorMode !== 'limit' ||
      !Number.isFinite(spec.rockAngle) ||
      spec.rockAngle <= 0 ||
      spec.rockAngle >= spec.pivotTravel.max)
  )
    return 'rocker threshold';
  if (spec.reciprocating && (!spec.slide?.speed || spec.slide.speed < 0 || spec.fixed)) return 'cycling slide';
  if (spec.hoistRatio !== undefined && (!spec.fixed || ![spec.hoistSlack ? 1 : 2, 2, 3].includes(spec.hoistRatio)))
    return 'hoist ratio';
  if (spec.hoistSlack !== undefined && !(spec.hoistRatio && spec.hoistSlack >= 1 && spec.hoistSlack <= 120))
    return 'hoist slack';
  if (
    spec.ropeSlack !== undefined &&
    (!spec.fixed || !Number.isFinite(spec.ropeSlack) || spec.ropeSlack < 1 || spec.ropeSlack > 120)
  )
    return 'rope slack';
  if (
    spec.springPreload !== undefined &&
    (!spec.spring || !Number.isFinite(spec.springPreload) || Math.abs(spec.springPreload) > 100)
  )
    return 'spring preload';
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
