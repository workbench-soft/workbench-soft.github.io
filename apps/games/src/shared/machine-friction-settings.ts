import type { Kind } from './machine.ts';
import type { InstanceParameter } from './machine-instance-parameters.ts';
import { FRICTION_CLUTCHES } from './machine-friction-catalog.ts';
import { RUNNER_PARTS } from './machine-runner-catalog.ts';
import type { PartSpec } from './machine-materials.ts';

export const CLUTCH_TORQUE_RANGE = { min: 0.5, max: 120 } as const;

function torque(defaultValue: number): readonly InstanceParameter[] {
  return Object.freeze([
    Object.freeze({
      key: 'clutchTorque',
      kind: 'number',
      label: 'Maximum clutch torque per belt (N m)',
      unit: 'N m',
      ...CLUTCH_TORQUE_RANGE,
      defaultValue,
    } as const),
  ]);
}

const registry: Partial<Record<Kind, readonly InstanceParameter[]>> = {
  lightFrictionClutch: torque(FRICTION_CLUTCHES.lightFrictionClutch.clutchTorque!),
  heavyFrictionClutch: torque(FRICTION_CLUTCHES.heavyFrictionClutch.clutchTorque!),
  // G07 belt runners: the belt grip of the source or receiver shaft.
  ...Object.fromEntries(Object.entries(RUNNER_PARTS).map(([kind, spec]) => [kind, torque(spec.clutchTorque ?? 0)])),
};

export function frictionParameters(kind: Kind) {
  return registry[kind];
}

export function clutchSpecError(spec: PartSpec): string | undefined {
  if (spec.clutch && (spec.transmission !== 'belt' || spec.signal !== 'actuator' || spec.drive !== undefined))
    return 'clutch configuration';
  if (spec.clutchTorque === undefined) return;
  const { min, max } = CLUTCH_TORQUE_RANGE;
  if (!Number.isFinite(spec.clutchTorque) || spec.clutchTorque < min || spec.clutchTorque > max) return 'clutchTorque';
  if (!spec.clutch && !spec.runner) return 'clutchTorque coupling';
}
