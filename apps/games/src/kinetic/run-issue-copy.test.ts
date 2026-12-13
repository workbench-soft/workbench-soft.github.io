import { describe, expect, it } from 'vitest';
import en from './i18n/text/run-issue/en.ts';
import { knownRunIssue } from './run-issue-copy.ts';
import { localRunIssue } from './terrain-reason.ts';

describe('Run issues in the person’s language', () => {
  it('maps each shared validator text to its translation', () => {
    expect(knownRunIssue(en.onePinion, 'de')).toBe('Nutze vor dem Start nur ein Ritzel pro Zahnstange.');
    expect(knownRunIssue(en.excessWires, 'en')).toBe(en.excessWires);
    expect(knownRunIssue('Unknown validator text', 'ru')).toBeUndefined();
  });

  it('reaches the person through the terrain run-issue mapper', () => {
    expect(localRunIssue(en.customDriveSpeed, 0, 'ru')).toBe('Своя скорость привода доступна только в песочнице.');
    expect(localRunIssue('Other text', 0, 'ru')).toBe('Other text');
  });
});
