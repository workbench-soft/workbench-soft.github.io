import { describe, expect, it } from 'vitest';
import { KINETIC_LANGS } from './i18n/lang.ts';
import { catapultSummary, latchSummary, partName } from './part-name.ts';
import { PARTS } from '../shared/machine.ts';

const KINDS = ['slackLiftingBlock', 'slackRatioLift', 'springCatapult', 'longCatapult'] as const;

describe('localized W03 part names', () => {
  it('uses the English catalogue name for English', () => {
    for (const kind of KINDS) expect(partName(kind, 'en')).toBe(PARTS[kind].name);
  });

  it('shows a translated name in every other language', () => {
    for (const lang of KINETIC_LANGS.filter((code) => code !== 'en')) {
      for (const kind of KINDS) expect(partName(kind, lang)).not.toBe(PARTS[kind].name);
    }
  });

  it('falls back to the English name for kinds without a catalogue yet', () => {
    expect(partName('ball', 'ru')).toBe(PARTS.ball.name);
  });

  it('summarises the gravity latch and catapults in the chosen language', () => {
    expect(latchSummary('releaseLatch', 'en')).toBe('Gravity latch · held until HIGH release · rearm on Reset');
    expect(latchSummary('releaseLatch', 'nb')).toContain('Tyngdekraftlås');
    expect(latchSummary('springCatapult', 'ru')).toContain('Пружинная катапульта');
  });

  it('fills the catapult summary with the localized name and torque', () => {
    expect(catapultSummary('longCatapult', 'de')).toBe(
      'Federkatapult mit langem Arm · 160 N m · wartet auf HIGH · spannt beim Zurücksetzen',
    );
  });
});
