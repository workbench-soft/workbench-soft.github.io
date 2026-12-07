import { describe, expect, it } from 'vitest';
import {
  correctionKeys,
  correctionRange,
  defaultCorrection,
  validateCorrection,
} from './engine/color-correction-schema';

describe('Paint P25 versioned correction parameters', () => {
  it('has independent, identity-default settings for every manual basic control', () => {
    const one = defaultCorrection(),
      two = defaultCorrection();
    expect(one).toEqual({
      version: 1,
      strength: 100,
      values: Object.fromEntries(correctionKeys.map((key) => [key, 0])),
    });
    one.values.exposure = 1;
    expect(two.values.exposure).toBe(0);
    expect(correctionRange('exposure')).toEqual([-5, 5]);
    expect(correctionRange('tint')).toEqual([-100, 100]);
  });

  it('round-trips a valid finite versioned record without sharing mutable objects', () => {
    const record = defaultCorrection();
    record.values.exposure = -1.7;
    record.values.shadows = 31;
    record.strength = 27;
    const parsed = validateCorrection(JSON.parse(JSON.stringify(record)));
    expect(parsed).toEqual(record);
    expect(parsed).not.toBe(record);
    expect(parsed.values).not.toBe(record.values);
  });

  it.each(['version', 'strength', 'values'] as const)('rejects malformed %s', (key) => {
    const record = defaultCorrection();
    expect(() => validateCorrection({ ...record, [key]: undefined })).toThrow();
  });

  it('rejects unknown keys, missing keys and out-of-range or non-finite sliders', () => {
    const valid = defaultCorrection();
    expect(() => validateCorrection({ ...valid, secret: true })).toThrow();
    expect(() => validateCorrection({ ...valid, values: { ...valid.values, unknown: 1 } })).toThrow();
    expect(() => validateCorrection({ ...valid, values: { ...valid.values, exposure: 5.1 } })).toThrow();
    expect(() => validateCorrection({ ...valid, values: { ...valid.values, contrast: NaN } })).toThrow();
    expect(() => validateCorrection({ ...valid, values: { ...valid.values, tint: Infinity } })).toThrow();
    expect(() => validateCorrection({ ...valid, strength: -0.001 })).toThrow();
    expect(() => validateCorrection({ ...valid, strength: 100.1 })).toThrow();
    const { exposure: _omit, ...withoutExposure } = valid.values;
    expect(() => validateCorrection({ ...valid, values: withoutExposure })).toThrow();
  });
});
