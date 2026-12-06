import { describe, expect, it } from 'vitest';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import {
  createLayerCorrection,
  layerCorrectionChanged,
  validateLayerCorrection,
} from './engine/color-correction-layer';
import {
  correctionRecords,
  hasEnabledCorrection,
  removeCorrectionRecord,
  reorderCorrectionRecord,
  upsertCorrectionRecord,
} from './engine/color-correction-stack-ops';
import { renderCorrectionRecordTile } from './engine/color-correction-stack-render';
import { renderColorCorrection } from './engine/color-correction-raster';
import { encodeCorrectionMask } from './engine/color-correction-mask';
import { prepareCorrectionProject, restoreCorrectionLayers } from './engine/color-correction-project';

const recipe = (exposure: number) => {
  const r = defaultAdvancedCorrection();
  r.values.exposure = exposure;
  return r;
};
const mask = () => encodeCorrectionMask({ x: 1, y: 0, width: 2, height: 1 }, Uint8Array.from([128, 255]));

describe('P25 stack append preserves the original layer and legacy format', () => {
  it('upgrades a legacy single correction only when a second record is added', () => {
    const first = createLayerCorrection(recipe(0.5), true, mask())!;
    expect(first.version).toBe(2);
    const stack = upsertCorrectionRecord(first, 1, recipe(1), true)!;
    expect(stack.version).toBe(3);
    const records = correctionRecords(stack);
    expect(records).toHaveLength(2);
    expect(records[0]!.mask).toEqual(mask());
    expect(records[1]!.mask).toBeUndefined();
    expect(records[0]!.id).not.toEqual(records[1]!.id);
    expect(layerCorrectionChanged(first, stack)).toBe(true);
  });
});

describe('P25 stack rendering order and disabled coverage', () => {
  it('renders all enabled corrections in order with intact alpha and mask feathering', () => {
    const first = createLayerCorrection(recipe(0.5), true)!;
    const stack = upsertCorrectionRecord(first, 1, recipe(1), true, mask())!;
    const pixels = Uint8ClampedArray.from([50, 80, 90, 255, 70, 80, 90, 255, 90, 80, 90, 0]);
    const step = renderColorCorrection(pixels, recipe(0.5));
    const expected = renderColorCorrection(step, recipe(1), Uint8Array.from([0, 128, 255]));
    const actual = renderCorrectionRecordTile(pixels, correctionRecords(stack), { x: 0, y: 0, w: 3, h: 1 });
    expect(actual).toEqual(expected);
    expect(actual.slice(0, 4)).toEqual(step.slice(0, 4));
    expect(actual.slice(-4)).toEqual(pixels.slice(-4));
    expect(pixels[0]).toBe(50);
    expect(hasEnabledCorrection(stack)).toBe(true);
    const disabled = upsertCorrectionRecord(stack, 1, recipe(1), false, mask())!;
    expect(renderCorrectionRecordTile(pixels, correctionRecords(disabled), { x: 0, y: 0, w: 3, h: 1 })).toEqual(step);
  });
});

describe('P25 stack reordering and removal', () => {
  it('preserves stable record identities through reorder, edit, and removal', () => {
    const stack = upsertCorrectionRecord(createLayerCorrection(recipe(0.4), true), 1, recipe(0.8), true)!;
    const ids = correctionRecords(stack).map((record) => record.id);
    const moved = reorderCorrectionRecord(stack, 1, -1);
    expect(correctionRecords(moved).map((record) => record.id)).toEqual(ids.reverse());
    const edited = upsertCorrectionRecord(moved, 0, recipe(1.2), true)!;
    expect(correctionRecords(edited)[0]!.id).toBe(ids[0]);
    expect(correctionRecords(removeCorrectionRecord(edited, 1))).toHaveLength(1);
    expect(removeCorrectionRecord(createLayerCorrection(recipe(1), true), 0)).toBeUndefined();
    expect(() => reorderCorrectionRecord(stack, 0, -1)).toThrow();
  });
});

describe('P25 stack portable project migration and hostile input', () => {
  it('roundtrips valid version 3 records in project 2 without raster changes', () => {
    const stack = upsertCorrectionRecord(createLayerCorrection(recipe(1), true), 1, recipe(-0.5), false, mask())!;
    const file = { format: 'workbench-paint', version: 2, width: 4, height: 3, layers: [{ colorCorrection: stack }] };
    const decoded = prepareCorrectionProject(JSON.parse(JSON.stringify(file)));
    expect(restoreCorrectionLayers([{ colorCorrection: undefined }], decoded.corrections)[0]!.colorCorrection).toEqual(
      stack,
    );
    expect(validateLayerCorrection(stack, { width: 4, height: 3 })).toEqual(stack);
  });
  it('rejects duplicate IDs, unsupported records and wrong project coordinates', () => {
    const stack = upsertCorrectionRecord(createLayerCorrection(recipe(1), true), 1, recipe(2), true, mask())!;
    if (stack.version !== 3) throw new Error('Expected stack.');
    const bad = { ...stack, records: [{ ...stack.records[0] }, { ...stack.records[0] }] };
    expect(() => validateLayerCorrection(bad)).toThrow(/Duplicate/);
    expect(() => validateLayerCorrection({ ...stack, records: Array(9).fill(stack.records[0]) })).toThrow();
    expect(() => validateLayerCorrection({ ...stack, records: [{ ...stack.records[0], id: {} }] })).toThrow();
    expect(() => validateLayerCorrection(stack, { width: 2, height: 1 })).toThrow();
  });
});
