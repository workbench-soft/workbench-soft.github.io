import { describe, expect, it } from 'vitest';
import { LIMIT, WORLD } from './machine.ts';
import { isTranslateParts } from './machine-translate.ts';
import { translation, translationParts } from '../../worker/machine-translate-fixture.ts';

describe('Bounded translation schema', () => {
  it('requires a dense, nonempty, unique target set within the existing part limit', () => {
    const part = translationParts(1)[0];
    for (const bases of [[], Array(1), [part, undefined], [part, part], translationParts(LIMIT + 1)]) {
      expect(isTranslateParts({ ...translation(), bases })).toBe(false);
    }
    expect(isTranslateParts(translation(translationParts(1)))).toBe(true);
    expect(isTranslateParts(translation(translationParts(LIMIT)))).toBe(true);
  });

  it('keeps the existing one-to-48-character part ID alphabet and full base validation', () => {
    const part = translationParts(1)[0];
    for (const id of ['', 'x'.repeat(49), 'contains space', 'name_with_underscore']) {
      expect(isTranslateParts(translation([{ ...part, id }]))).toBe(false);
    }
    expect(isTranslateParts(translation([{ ...part, id: 'A-9'.repeat(16) }]))).toBe(true);
    for (const base of [
      { ...part, kind: 'unknown' },
      { ...part, a: NaN },
      { ...part, driveSpeed: 2 },
    ]) {
      expect(isTranslateParts({ ...translation(), bases: [base] })).toBe(false);
    }
  });

  it('requires finite numeric deltas no larger than a full world diameter', () => {
    for (const value of [undefined, null, '12', true, NaN, Infinity, -Infinity, 2 * WORLD + 1, -2 * WORLD - 1]) {
      expect(isTranslateParts({ ...translation(), dx: value })).toBe(false);
      expect(isTranslateParts({ ...translation(), dy: value })).toBe(false);
    }
    expect(isTranslateParts(translation(translationParts(), 2 * WORLD, -2 * WORLD))).toBe(true);
    for (const value of [null, [], {}, { ...translation(), t: 'edit' }]) expect(isTranslateParts(value)).toBe(false);
  });
});
