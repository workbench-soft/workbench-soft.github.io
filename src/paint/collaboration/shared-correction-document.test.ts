import { describe, expect, it } from 'vitest';
import { admitSharedCorrectionDocument } from './shared-correction-document';
import { correction, first, maskAsset, metadata, removed, room, second } from './shared-correction-document-fixture';

describe('Paint P25 shared correction room admission', () => {
  it('retains tombstoned recipes and counts deduplicated masks with existing room assets', () => {
    const base = room();
    base.assets.set(maskAsset, { kind: 'rgba', width: 2, height: 2 });
    const input = {
      ...metadata(),
      composition: correction(),
      layers: [
        { layerId: removed, stack: correction(true) },
        { layerId: first, stack: correction(true) },
      ],
    };
    const result = admitSharedCorrectionDocument(base, input);
    expect(result.document.layers.map(({ layerId }) => layerId)).toEqual([first, removed]);
    expect(result.document.composition).toEqual(input.composition);
    expect(result.assets.size).toBe(1);
    expect(result.bytes).toBe(16);
    expect(result.assets).not.toBe(base.assets);
    result.document.layers[0]!.stack.records[0]!.recipe.values.exposure = 2;
    expect(input.layers[1]!.stack.records[0]!.recipe.values.exposure).toBe(1);
  });

  it('rejects unknown, duplicate and sparse layer entries and composition masks', () => {
    const base = room();
    const entry = { layerId: first, stack: correction() };
    for (const layers of [[entry, entry], [{ ...entry, layerId: '0'.repeat(32) }], Array(1)])
      expect(() => admitSharedCorrectionDocument(base, { ...metadata(), layers })).toThrow();
    expect(() => admitSharedCorrectionDocument(base, { ...metadata(), composition: correction(true) })).toThrow();
  });

  it('rejects a correction digest conflicting with an existing raster or mask format', () => {
    const base = room();
    const input = { ...metadata(), layers: [{ layerId: second, stack: correction(true) }] };
    base.assets.set(maskAsset, { kind: 'rgba', width: 1, height: 4 });
    expect(() => admitSharedCorrectionDocument(base, input)).toThrow('Conflicting');
    base.assets.set(maskAsset, { kind: 'mask', width: 2, height: 2 });
    expect(() => admitSharedCorrectionDocument(base, input)).toThrow('Conflicting');
  });

  it('applies the existing room-wide asset count and byte limits to adjustments', () => {
    const base = room();
    const input = { ...metadata(), layers: [{ layerId: first, stack: correction(true) }] };
    for (let i = 0; i < 512; i++)
      base.assets.set(i.toString(16).padStart(64, '0'), { kind: 'rgba', width: 1, height: 1 });
    expect(() => admitSharedCorrectionDocument(base, input)).toThrow('resource bounds');
    base.assets.clear();
    for (let i = 0; i < 16; i++)
      base.assets.set(i.toString(16).padStart(64, '0'), { kind: 'rgba', width: 4000, height: 2000 });
    expect(admitSharedCorrectionDocument(base, metadata()).bytes).toBe(512_000_000);
    expect(() => admitSharedCorrectionDocument(base, input)).toThrow('resource bounds');
  });
});
