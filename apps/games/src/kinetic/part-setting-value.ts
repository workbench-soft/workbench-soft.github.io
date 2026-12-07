import { validInstanceParameter, type InstanceParameter } from '../shared/machine-instance-parameters.ts';
import { decimalNumber } from './decimal-number.ts';

export const UNCHANGED_SETTING = 'Setting has not changed.';

export function settingValue(parameter: InstanceParameter, text: string) {
  return parameter.kind === 'boolean' ? (text === '0' || text === '1' ? Number(text) : NaN) : decimalNumber(text);
}

export function settingRange(parameter: Exclude<InstanceParameter, { kind: 'boolean' }>) {
  const type = parameter.kind === 'integer' ? 'a whole number' : 'a finite value';
  return `Use ${type} from ${parameter.min} to ${parameter.max} ${parameter.unit}.`;
}

export function settingError(parameter: InstanceParameter, value: number) {
  if (parameter.kind === 'boolean') return value === 0 || value === 1 ? '' : 'Choose ON or OFF.';
  if (!Number.isFinite(value)) return 'Enter a finite number using a decimal point or comma.';
  return validInstanceParameter(parameter, value) ? '' : settingRange(parameter);
}
