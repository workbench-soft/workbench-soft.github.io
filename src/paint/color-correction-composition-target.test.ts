import { describe, expect, it } from 'vitest';
import { applyCompositionRecord, planCompositionRecord } from './engine/color-correction-composition-target';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import { type CorrectionStack } from './engine/color-correction-stack';

const size = { width: 8, height: 6 };
function recipe(exposure: number) {
  const result = defaultAdvancedCorrection();
  result.values.exposure = exposure;
  return result;
}
function stack(): CorrectionStack {
  return {
    version: 3,
    records: [
      { id: '11111111111111111111111111111111', enabled: true, recipe: recipe(1) },
      { id: '22222222222222222222222222222222', enabled: false, recipe: recipe(-1) },
      { id: '33333333333333333333333333333333', enabled: true, recipe: recipe(2) },
    ],
  };
}

describe('Paint P25 composition correction target', () => {
  it('edits a record over its prefix, never its own or later adjustments', () => {
    const source = stack();
    const plan = planCompositionRecord(source, size, { index: 1 });
    expect(plan.index).toBe(1);
    expect(plan.count).toBe(3);
    expect(plan.initial).toEqual(recipe(-1));
    expect(plan.enabled).toBe(false);
    expect(plan.preceding?.records).toEqual(source.records.slice(0, 1));
    plan.initial.values.exposure = 3;
    expect(plan.stack).toEqual(source);
    expect(source).toEqual(stack());
  });

  it('duplicates a record after the whole preceding stack without replacing its identity', () => {
    const source = stack();
    const plan = planCompositionRecord(source, size, { index: 1, mode: 'duplicate' });
    expect(plan.index).toBe(3);
    expect(plan.forceDirty).toBe(true);
    expect(plan.preceding).toEqual(source);
    const next = applyCompositionRecord(plan.stack, size, plan.index, plan.initial, plan.enabled);
    expect(next?.records.slice(0, 3)).toEqual(source.records);
    expect(next?.records[3]?.recipe).toEqual(recipe(-1));
    expect(next?.records[3]?.enabled).toBe(false);
    expect(next?.records[3]?.id).not.toBe(source.records[1]?.id);
  });

  it('creates a version-three stack on the first edit and preserves record identity on edits', () => {
    const next = applyCompositionRecord(undefined, size, 0, recipe(1), true);
    expect(next?.version).toBe(3);
    expect(next?.records).toHaveLength(1);
    const edited = applyCompositionRecord(next, size, 0, recipe(2), false);
    expect(edited?.records[0]).toEqual({ id: next?.records[0]?.id, recipe: recipe(2), enabled: false });
    expect(next?.records[0]?.recipe).toEqual(recipe(1));
  });

  it('does not create an adjustment when a new draft is neutral', () => {
    expect(applyCompositionRecord(undefined, size, 0, defaultAdvancedCorrection(), true)).toBeUndefined();
  });

  it('rejects invalid record choices and a full stack before capturing the preview', () => {
    expect(() => planCompositionRecord(stack(), size, { index: 3 })).toThrow('Unknown correction record');
    expect(() => planCompositionRecord(undefined, size, { mode: 'duplicate' })).toThrow('Unknown correction record');
    const full: CorrectionStack = {
      version: 3,
      records: Array.from({ length: 8 }, (_, index) => ({
        id: index.toString(16).padStart(32, '0'),
        enabled: true,
        recipe: recipe(1),
      })),
    };
    expect(() => planCompositionRecord(full, size, { mode: 'append' })).toThrow('Correction stack is full');
    expect(() => planCompositionRecord(full, size, { index: 0, mode: 'duplicate' })).toThrow(
      'Correction stack is full',
    );
  });
});
