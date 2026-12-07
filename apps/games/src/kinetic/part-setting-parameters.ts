import { instanceParameters } from '../shared/machine-instance-parameters.ts';
import type { Kind } from '../shared/machine.ts';

export function partSettingParameters(kind: Kind, level: number) {
  return instanceParameters(kind).filter((parameter) => parameter.kind !== 'number' || level === -1);
}
