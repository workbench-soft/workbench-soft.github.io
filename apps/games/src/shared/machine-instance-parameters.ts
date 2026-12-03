import type { Kind, Part } from './machine.ts';

export const INSTANCE_PARAMETER_VERSION = 1;
export const MAX_DELAY_TICKS = 600;
export const DEFAULT_DELAY_TICKS = 60;

export type InstanceParameter =
  | Readonly<{
      key: 'delayTicks';
      kind: 'integer';
      label: string;
      unit: 'tick';
      min: number;
      max: number;
      defaultValue: number;
    }>
  | Readonly<{ key: 'switchOn'; kind: 'boolean'; label: string; defaultValue: boolean }>
  | Readonly<{
      key: 'driveSpeed';
      kind: 'number';
      label: string;
      unit: 'rad/s';
      min: number;
      max: number;
      defaultValue: number;
    }>;

const timer: InstanceParameter = {
  key: 'delayTicks',
  kind: 'integer',
  label: 'Delay (60 ticks = 1 second)',
  unit: 'tick',
  min: 1,
  max: MAX_DELAY_TICKS,
  defaultValue: DEFAULT_DELAY_TICKS,
};
const manual: InstanceParameter = {
  key: 'switchOn',
  kind: 'boolean',
  label: 'Initial switch state',
  defaultValue: false,
};

const drive = (defaultValue: number): readonly InstanceParameter[] =>
  Object.freeze([
    Object.freeze({
      key: 'driveSpeed',
      kind: 'number',
      label: 'Drive speed (rad/s)',
      unit: 'rad/s',
      min: -6,
      max: 6,
      defaultValue,
    } as const),
  ]);

const registry: Partial<Record<Kind, readonly InstanceParameter[]>> = {
  adjustableTimer: Object.freeze([Object.freeze(timer)]),
  manualSwitch: Object.freeze([Object.freeze(manual)]),
  gearDrive: drive(3),
  switchedGear: drive(3),
  pulleyDrive: drive(-3),
  switchedPulley: drive(-3),
};
const empty: readonly InstanceParameter[] = Object.freeze([]);

export function instanceParameters(kind: Kind): readonly InstanceParameter[] {
  return registry[kind] ?? empty;
}

export function validInstanceParameter(parameter: InstanceParameter, value: unknown): boolean {
  if (parameter.kind === 'boolean') return typeof value === 'boolean';
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    (parameter.kind !== 'integer' || Number.isInteger(value)) &&
    value >= parameter.min &&
    value <= parameter.max
  );
}

export function instanceParameterValue(part: Part, parameter: InstanceParameter): number | boolean {
  return part[parameter.key] ?? parameter.defaultValue;
}
