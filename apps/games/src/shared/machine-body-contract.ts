import type { PartSpec } from './machine-materials.ts';

export const BODY_GEOMETRY_VERSION = 1;
export type BodyType = 'static' | 'dynamic' | 'kinematic';

export function bodyType(spec: PartSpec): BodyType {
  return spec.transmission ? 'dynamic' : spec.motor !== undefined ? 'kinematic' : spec.fixed ? 'static' : 'dynamic';
}

/** A latched mechanism starts immobile; its release handler changes it to dynamic. */
export function initialBodyType(spec: PartSpec): BodyType {
  return spec.releaseLatch ? 'static' : bodyType(spec);
}

export function collisionProxy(spec: PartSpec) {
  return spec.round
    ? ({ shape: 'circle', radius: spec.w / 2, unit: 'px' } as const)
    : ({ shape: 'box', width: spec.w, height: spec.h, unit: 'px' } as const);
}

export function sensorFixture(spec: PartSpec): boolean {
  return spec.signal === 'sensor' && spec.sensorMode !== 'limit' && spec.sensorMode !== 'pressure';
}
