import { describe, expect, it } from 'vitest';
import { defaultCorrection } from './engine/color-correction-schema';
import { colorCorrectionChanges, correctionValueLabel } from './engine/color-correction-changes';

describe('Paint P25 accessible automatic-control deltas', () => {
  it('returns exact signed differences and leaves unchanged controls out of the changed view', () => {
    const before = defaultCorrection(),
      after = defaultCorrection();
    before.values.shadows = 5;
    after.values.shadows = 18;
    after.values.exposure = 0.7;
    after.values.highlights = -24;
    expect(colorCorrectionChanges(before, after)).toEqual([
      { key: 'exposure', from: 0, to: 0.7, delta: 0.7 },
      { key: 'highlights', from: 0, to: -24, delta: -24 },
      { key: 'shadows', from: 5, to: 18, delta: 13 },
    ]);
    expect(correctionValueLabel('exposure', 0.7)).toBe('+0.7 EV');
    expect(correctionValueLabel('highlights', -24)).toBe('-24');
    expect(correctionValueLabel('shadows', 18)).toBe('+18');
  });

  it('lists no changes for two equivalent valid settings', () => {
    expect(colorCorrectionChanges(defaultCorrection(), defaultCorrection())).toEqual([]);
  });
});
