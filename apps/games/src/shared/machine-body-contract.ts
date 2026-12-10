import type { PartSpec } from './machine-materials.ts';

export const BODY_GEOMETRY_VERSION = 1;
export type BodyType = 'static' | 'dynamic' | 'kinematic';

export function bodyType(spec: PartSpec): BodyType {
  if (spec.releaseLatch) return 'static';
  return spec.transmission ? 'dynamic' : spec.motor !== undefined ? 'kinematic' : spec.fixed ? 'static' : 'dynamic';
}

export function collisionProxy(spec: PartSpec) {
  if (spec.fixtures) return { shape: 'compound', boxes: spec.fixtures, unit: 'px' } as const;
  return spec.round
    ? ({ shape: 'circle', radius: spec.w / 2, unit: 'px' } as const)
    : ({ shape: 'box', width: spec.w, height: spec.h, unit: 'px', ...(spec.oneWay ? { oneWay: true } : {}) } as const);
}

export function sensorFixture(spec: PartSpec): boolean {
  return (
    spec.signal === 'sensor' && !spec.remoteSensor && spec.sensorMode !== 'limit' && spec.sensorMode !== 'pressure'
  );
}
