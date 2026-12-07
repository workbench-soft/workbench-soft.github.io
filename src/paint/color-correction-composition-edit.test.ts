import { describe, expect, it } from 'vitest';
import { applyCompositionRecord } from './engine/color-correction-composition-target';
import type { CorrectionStack } from './engine/color-correction-stack';
import type { AdvancedCorrectionSettings } from './engine/color-correction-advanced-types';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import { removeCorrectionRecord, reorderCorrectionRecord } from './engine/color-correction-stack-ops';
import { recipe } from './color-correction-composition-project-fixture';

const size = { width: 2, height: 2 };
const upsertCompositionRecord = (
  before: CorrectionStack | undefined,
  index: number,
  recipe: AdvancedCorrectionSettings,
  enabled: boolean,
) => applyCompositionRecord(before, size, index, recipe, enabled);

describe('composition adjustment record editing', () => {
  it('creates a version-3 stack and preserves the ID on edits', () => {
    const first = upsertCompositionRecord(undefined, 0, recipe(0.5), true)!;
    expect(first.version).toBe(3);
    expect(first.records).toHaveLength(1);
    expect(first.records[0].id).toMatch(/^[a-f0-9]{32}$/);
    expect(first.records[0].mask).toBeUndefined();
    const updated = upsertCompositionRecord(first, 0, recipe(1), false)!;
    expect(updated.records[0]).toMatchObject({ id: first.records[0].id, enabled: false });
    expect(first.records[0].recipe.values.exposure).toBe(0.5);
    expect(updated.records[0].recipe.values.exposure).toBe(1);
  });

  it('appends distinct IDs, reorders, and removes the final adjustment', () => {
    const first = upsertCompositionRecord(undefined, 0, recipe(0.4), true)!;
    const second = upsertCompositionRecord(first, 1, recipe(0.4), true)!;
    expect(second.records[0].id).not.toBe(second.records[1].id);
    const reordered = reorderCorrectionRecord(second, 1, -1);
    expect(reordered.records.map((record) => record.id)).toEqual(second.records.map((record) => record.id).reverse());
    const remaining = removeCorrectionRecord(reordered, 0);
    expect(remaining).toEqual(first);
    expect(removeCorrectionRecord(remaining, 0)).toBeUndefined();
    expect(upsertCompositionRecord(first, 0, defaultAdvancedCorrection(), true)).toBeUndefined();
  });

  it('rejects invalid index and stack overflow without changing the old stack', () => {
    const first = upsertCompositionRecord(undefined, 0, recipe(0.4), true)!;
    expect(() => upsertCompositionRecord(first, 2, recipe(1), true)).toThrow('Unknown correction record.');
    let full = first;
    for (let index = 1; index < 8; index++) full = upsertCompositionRecord(full, index, recipe(1), true)!;
    expect(() => upsertCompositionRecord(full, 8, recipe(1), true)).toThrow('Correction stack is full.');
    expect(full.records).toHaveLength(8);
  });
});
