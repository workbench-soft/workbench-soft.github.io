import { toyProfileError } from './machine-toy-profile.ts';
import { geometryError } from './machine-geometry-validation.ts';
import type { PartSpec } from './machine-materials.ts';
import { fluidSpecError } from './machine-fluid-parameters.ts';
import { clutchSpecError, CLUTCH_TORQUE_RANGE } from './machine-friction-settings.ts';

export const PHYSICAL_PARAMETER_VERSION = 1;
export const MATERIAL_DEFAULTS = { density: 1, friction: 0.45, restitution: 0.18 } as const;

// Catalog poses use pixels/radians; Planck materials and motors use SI.
export const PHYSICAL_PARAMETERS = {
  w: { unit: 'px', min: 1, max: 8192 },
  h: { unit: 'px', min: 1, max: 8192 },
  density: { unit: 'kg/m²', min: 0.01, max: 100 },
  friction: { unit: 'ratio', min: 0, max: 4 },
  restitution: { unit: 'ratio', min: 0, max: 1 },
  motor: { unit: 'rad/s', min: -30, max: 30 },
  drive: { unit: 'rad/s', min: -30, max: 30 },
  driveTorque: { unit: 'N m', min: 0.1, max: 1000 },
  clutchTorque: { unit: 'N m', ...CLUTCH_TORQUE_RANGE },
  belt: { unit: 'm/s', min: -30, max: 30 },
  pivotLimit: { unit: 'rad', min: 0.01, max: Math.PI },
  slideTravel: { unit: 'px', min: 1, max: 8192 },
  slideSpeed: { unit: 'px/s', min: -1000, max: 1000 },
  slideForce: { unit: 'N', min: 0.01, max: 10000 },
  winchSpeed: { unit: 'px/s', min: 1, max: 500 },
  winchForce: { unit: 'N', min: 1, max: 1000 },
  winchMinimum: { unit: 'px', min: 40, max: 480 },
  winchPayout: { unit: 'px', min: 1, max: 440 },
  springFrequency: { unit: 'Hz', min: 0.5, max: 12 },
  springDamping: { unit: 'ratio', min: 0, max: 1 },
} as const;

type Parameter = keyof typeof PHYSICAL_PARAMETERS;

function inRange(name: Parameter, value: unknown): boolean {
  const { min, max } = PHYSICAL_PARAMETERS[name];
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

export function physicalSpecError(spec: PartSpec): string | undefined {
  const fluidIssue = fluidSpecError(spec);
  if (fluidIssue) return fluidIssue;
  for (const name of ['w', 'h'] as const) {
    if (!inRange(name, spec[name])) return name;
  }
  if (spec.round && spec.w !== spec.h) return 'round dimensions';
  const clutchIssue = clutchSpecError(spec);
  if (clutchIssue) return clutchIssue;
  if (spec.driveTorque !== undefined) {
    if (!inRange('driveTorque', spec.driveTorque)) return 'driveTorque';
    if (!spec.transmission || spec.drive === undefined) return 'driveTorque motor';
  }
  for (const name of ['density', 'friction', 'restitution', 'motor', 'drive', 'belt', 'pivotLimit'] as const) {
    const value = spec[name];
    if (value !== undefined && !inRange(name, value)) return name;
  }
  if (
    spec.pivotOffset !== undefined &&
    (!Number.isFinite(spec.pivotOffset) || Math.abs(spec.pivotOffset) > spec.w / 2)
  ) {
    return 'pivotOffset';
  }
  if (spec.slide !== undefined) {
    const slide = spec.slide;
    if (!slide || !inRange('slideTravel', slide.travel)) return 'slide.travel';
    if (slide.speed !== undefined && !inRange('slideSpeed', slide.speed)) return 'slide.speed';
    if (slide.force !== undefined && !inRange('slideForce', slide.force)) return 'slide.force';
    if ((slide.speed === undefined) !== (slide.force === undefined)) return 'slide motor pair';
  }
  if (spec.rack && (!spec.slide || spec.slide.speed !== undefined || spec.fixed || spec.transmission || spec.pivot))
    return 'rack configuration';
  if (spec.rack && spec.slide && spec.w / 2 <= spec.slide.travel + 5) return 'rack travel';
  if (spec.winch !== undefined) {
    if (!spec.winch || !inRange('winchSpeed', spec.winch.speed)) return 'winch.speed';
    if (!inRange('winchForce', spec.winch.force)) return 'winch.force';
    if (!inRange('winchMinimum', spec.winch.minimum)) return 'winch.minimum';
    if (spec.winch.payout !== undefined) {
      if (!inRange('winchPayout', spec.winch.payout)) return 'winch.payout';
      if (spec.signal !== 'actuator') return 'winch direction input';
    }
    if (!spec.fixed || spec.motor !== undefined || spec.transmission) return 'winch fixed anchor';
  }
  if (spec.spring !== undefined) {
    if (!spec.spring || !inRange('springFrequency', spec.spring.frequency)) return 'spring.frequency';
    if (!inRange('springDamping', spec.spring.damping)) return 'spring.damping';
    if (!spec.fixed || spec.motor !== undefined || spec.transmission || spec.winch) return 'spring fixed anchor';
  }
  return (spec.toy && toyProfileError(spec.toy)) ?? geometryError(spec);
}

export function checkedMaterial(kind: string, spec: PartSpec) {
  const error = physicalSpecError(spec);
  if (error) throw new Error('Invalid physical parameter for ' + kind + ': ' + error);
  return {
    density: spec.density ?? MATERIAL_DEFAULTS.density,
    friction: spec.friction ?? MATERIAL_DEFAULTS.friction,
    restitution: spec.restitution ?? MATERIAL_DEFAULTS.restitution,
  };
}
