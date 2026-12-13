import { fill } from './i18n/define.ts';
import { partEditCopy } from './part-edit-copy.ts';
import { validInstanceParameter, type InstanceParameter } from '../shared/machine-instance-parameters.ts';
import { decimalNumber } from './decimal-number.ts';

// Compared by identity in the panel, so it resolves once with the page language.
export const UNCHANGED_SETTING = partEditCopy().unchanged;

export function settingValue(parameter: InstanceParameter, text: string) {
  return parameter.kind === 'boolean' ? (text === '0' || text === '1' ? Number(text) : NaN) : decimalNumber(text);
}

export function settingRange(parameter: Exclude<InstanceParameter, { kind: 'boolean' }>) {
  const copy = partEditCopy();
  const text = parameter.kind === 'integer' ? copy.rangeWhole : copy.rangeFinite;
  return fill(text, { min: parameter.min, max: parameter.max, unit: parameter.unit });
}

export function settingError(parameter: InstanceParameter, value: number) {
  if (parameter.kind === 'boolean') return value === 0 || value === 1 ? '' : partEditCopy().onOff;
  if (!Number.isFinite(value)) return partEditCopy().finite;
  return validInstanceParameter(parameter, value) ? '' : settingRange(parameter);
}
