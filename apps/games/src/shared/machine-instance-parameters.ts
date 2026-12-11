import type { Kind, Part } from './machine.ts';
import { winchParameters } from './machine-winch-settings.ts';
import { linearParameters } from './machine-linear-settings.ts';
import { mechanicalParameters } from './machine-mechanical-settings.ts';
import { frictionParameters } from './machine-friction-settings.ts';
import { withShapeParameters } from './machine-part-shape-parameters.ts';
import { launchParameters, type LaunchParameter } from './machine-launch-parameters.ts';

export const INSTANCE_PARAMETER_VERSION = 1;
export const MAX_DELAY_TICKS = 600;
export const DEFAULT_DELAY_TICKS = 60;

export type InstanceParameter =
  | Readonly<{
      key: 'delayTicks' | 'size';
      kind: 'integer';
      label: string;
      unit: 'tick' | 'px';
      min: number;
      max: number;
      defaultValue: number;
    }>
  | Readonly<{ key: 'switchOn' | 'flip'; kind: 'boolean'; label: string; defaultValue: boolean }>
  | Readonly<{
      key:
        | 'driveSpeed'
        | 'driveTorque'
        | 'springFrequency'
        | 'springDamping'
        | 'slideSpeed'
        | 'slideForce'
        | 'slideTravel'
        | 'winchSpeed'
        | 'winchForce'
        | 'winchMinimum'
        | 'clutchTorque';
      kind: 'number';
      label: string;
      unit: 'rad/s' | 'N m' | 'Hz' | 'ratio' | 'px/s' | 'N' | 'px';
      min: number;
      max: number;
      defaultValue: number;
    }>
  | LaunchParameter;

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

const registry: Partial<Record<Kind, readonly InstanceParameter[]>> = {
  adjustableTimer: Object.freeze([Object.freeze(timer)]),
  manualSwitch: Object.freeze([Object.freeze(manual)]),
  handCrank: Object.freeze([Object.freeze(manual), ...(frictionParameters('handCrank') ?? [])]),
  wallSocket: Object.freeze([Object.freeze(manual)]),
  deskLamp: Object.freeze([Object.freeze({ ...manual, defaultValue: true })]), // the pull cord starts on
};
const empty: readonly InstanceParameter[] = Object.freeze([]);

export function instanceParameters(kind: Kind): readonly InstanceParameter[] {
  return withShapeParameters(kind, baseParameters);
}

function baseParameters(kind: Kind): readonly InstanceParameter[] {
  return (
    registry[kind] ??
    mechanicalParameters(kind) ??
    linearParameters(kind) ??
    winchParameters(kind) ??
    frictionParameters(kind) ??
    launchParameters(kind) ??
    empty
  );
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
