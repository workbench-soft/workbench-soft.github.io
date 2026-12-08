import { describe, expect, it } from 'vitest';
import { instanceParameters } from '../shared/machine-instance-parameters.ts';
import { groupState } from './group-test-support.ts';
import { selectOnly } from './selection-state.ts';
import { applyPartSetting } from './part-setting-submit.ts';
import { settingError, settingValue, UNCHANGED_SETTING } from './part-setting-value.ts';

const drive = instanceParameters('gearDrive')[0];
const timer = instanceParameters('adjustableTimer')[0];

function fixture() {
  const s = groupState();
  selectOnly(s, 'a');
  return s;
}

describe('Numeric part setting validation and submission', () => {
  it.each(['3,25', '3.25', ' 3,25 ', '+3.25', '325e-2'])('accepts equivalent finite input %s', (text) => {
    expect(settingValue(drive, text)).toBe(3.25);
    expect(settingError(drive, settingValue(drive, text))).toBe('');
  });
  it.each(['', ' ', '0x3', '1,2.3', 'Infinity', 'NaN', '1e309', '3 000'])('rejects ambiguous input %s', (text) => {
    expect(settingError(drive, settingValue(drive, text))).toContain('finite number');
  });
  it('validates registry ranges and integer-only settings', () => {
    expect(settingError(drive, 6.1)).toContain('from -6 to 6');
    expect(settingError(timer, 60.5)).toContain('whole number');
    expect(settingError(timer, 600)).toBe('');
    expect(settingError(timer, 601)).toContain('from 1 to 600');
  });
  it('does not materialize a default or resend a numerically unchanged value', () => {
    const s = fixture();
    delete s.design.parts[0].driveSpeed;
    expect(applyPartSetting(s, 'a', 'gearDrive', drive, 3, settingValue(drive, '3,0'))).toBe(UNCHANGED_SETTING);
    expect(s.send).not.toHaveBeenCalled();
  });
  it('sends one changed value against the latest authoritative part, preserving its pose', () => {
    const s = fixture();
    s.design.parts[0].x = 120.000001;
    const base = { ...s.design.parts[0] };
    expect(applyPartSetting(s, 'a', 'gearDrive', drive, 3, 3.25)).toBe('Setting change sent.');
    expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'edit', base, part: { ...base, driveSpeed: 3.25 } });
  });
  it('rejects invalid, stale, disallowed and non-editable settings before sending', () => {
    const s = fixture();
    expect(applyPartSetting(s, 'a', 'gearDrive', drive, 3, NaN)).toContain('finite number');
    expect(applyPartSetting(s, 'a', 'gearDrive', drive, 3, 10)).toContain('from -6 to 6');
    expect(applyPartSetting(s, 'a', 'gearDrive', drive, 2, 4)).toContain('latest state');
    expect(applyPartSetting(s, 'a', 'ball', drive, 3, 4)).toContain('latest state');
    s.phase = 'paused';
    expect(applyPartSetting(s, 'a', 'gearDrive', drive, 3, 4)).toContain('latest state');
    expect(s.send).not.toHaveBeenCalled();
  });
});
