import type { Kind } from './machine.ts';
import type { InstanceParameter } from './machine-instance-parameters.ts';

type Numeric = Extract<InstanceParameter, { kind: 'number' }>;
const numeric = (parameter: Numeric): readonly InstanceParameter[] => Object.freeze([Object.freeze(parameter)]);

const drive = (defaultValue: number) =>
  numeric({
    key: 'driveSpeed',
    kind: 'number',
    label: 'Drive speed (rad/s)',
    unit: 'rad/s',
    min: -6,
    max: 6,
    defaultValue,
  });

const torque = (defaultValue: number) =>
  numeric({
    key: 'driveTorque',
    kind: 'number',
    label: 'Maximum torque (N m)',
    unit: 'N m',
    min: 1,
    max: 240,
    defaultValue,
  });

const spring = (defaultValue: number, damping: number): readonly InstanceParameter[] =>
  Object.freeze([
    Object.freeze({
      key: 'springFrequency',
      kind: 'number',
      label: 'Spring frequency (Hz)',
      unit: 'Hz',
      min: 0.5,
      max: 12,
      defaultValue,
    } as const),
    Object.freeze({
      key: 'springDamping',
      kind: 'number',
      label: 'Spring damping ratio',
      unit: 'ratio',
      min: 0,
      max: 1,
      defaultValue: damping,
    } as const),
  ]);

const registry: Partial<Record<Kind, readonly InstanceParameter[]>> = {
  gearDrive: drive(3),
  switchedGear: drive(3),
  pulleyDrive: drive(-3),
  switchedPulley: drive(-3),
  gearTorqueLight: torque(8),
  gearTorqueHeavy: torque(240),
  pulleyTorqueLight: torque(8),
  pulleyTorqueHeavy: torque(240),
  softSpring: spring(0.8, 0.25),
  stiffSpring: spring(6, 0.55),
  dampedSpring: spring(0.8, 1),
  launchSpring: spring(3.6, 0.32),
  retractSpring: spring(3.2, 0.55),
};

export function mechanicalParameters(kind: Kind) {
  return registry[kind];
}
