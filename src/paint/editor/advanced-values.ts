import { ui } from './state-ui.js';
import type { AdvancedBooleanKey, AdvancedTextKey, AdvancedSettingKey } from './setting-types';

const booleanKeys: ReadonlySet<AdvancedSettingKey> = new Set([
  'textBold',
  'textItalic',
  'moveAutoSelect',
  'snapEnabled',
  'rulersEnabled',
  'guidesEnabled',
  'liftFill',
]);
export function advancedValue(id: AdvancedBooleanKey): boolean;
export function advancedValue(id: AdvancedTextKey): string;
export function advancedValue(id: AdvancedSettingKey): string | boolean;
export function advancedValue(id: AdvancedSettingKey): string | boolean {
  const value = ui.advancedSettingsPort.getValue(id);
  if (booleanKeys.has(id)) {
    if (typeof value === 'boolean') return value;
  } else if (typeof value === 'string') return value;
  throw new TypeError(`Invalid advanced setting: ${id}`);
}
