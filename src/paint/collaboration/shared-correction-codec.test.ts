import { describe, expect, it, vi } from 'vitest';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe';
import { encodeCorrectionMask } from '../engine/color-correction-mask';
import type { CorrectionStack } from '../engine/color-correction-stack';
import { restoreSharedCorrections, sharedCorrectionAssets, stageSharedCorrections } from './shared-correction-codec';

const size = { width: 8, height: 6 };
const guard = () => {};

function stack(): CorrectionStack {
  const recipe = defaultAdvancedCorrection();
  recipe.values.exposure = 1;
  const alpha = Uint8Array.of(0, 64, 128, 255);
  return {
    version: 3,
    records: [
      {
        id: '1'.repeat(32),
        recipe,
        enabled: true,
        mask: encodeCorrectionMask({ x: 0, y: 0, width: 2, height: 2 }, alpha),
      },
      {
        id: '2'.repeat(32),
        recipe,
        enabled: false,
        mask: encodeCorrectionMask({ x: 2, y: 1, width: 2, height: 2 }, alpha),
      },
    ],
  };
}

describe('Paint P25 shared correction codec', () => {
  it('roundtrips ordered recipes and exact feather coverage with a single private asset', async () => {
    const source = stack();
    const bytes = new Map<string, Uint8Array>();
    const stage = vi.fn(async (asset: { ref: { asset: string }; bytes: Uint8Array }) => {
      bytes.set(asset.ref.asset, asset.bytes);
    });
    const shared = await stageSharedCorrections(source, size, 'layer', stage, guard);
    expect(stage).toHaveBeenCalledOnce();
    expect(JSON.stringify(shared)).not.toContain('"data"');
    expect(sharedCorrectionAssets(shared, size, 'layer').assets.size).toBe(1);
    const restored = await restoreSharedCorrections(shared, size, 'layer', async (id) => bytes.get(id)!, guard);
    expect(restored).toEqual(source);
    restored.records[0]!.recipe.values.exposure = 2;
    expect(source.records[0]!.recipe.values.exposure).toBe(1);
  });

  it('rejects malformed metadata and composition masks before any asset reads', async () => {
    const shared = await stageSharedCorrections(stack(), size, 'layer', async () => {}, guard);
    const read = vi.fn(async () => new Uint8Array());
    await expect(restoreSharedCorrections(shared, size, 'composition', read, guard)).rejects.toThrow('masks');
    const duplicate = { ...shared, records: [shared.records[0], shared.records[0]] };
    await expect(restoreSharedCorrections(duplicate, size, 'layer', read, guard)).rejects.toThrow('Duplicate');
    const mask = shared.records[1]!.mask!;
    const conflicting = {
      ...shared,
      records: [shared.records[0], { ...shared.records[1], mask: { ...mask, width: 1, height: 4 } }],
    };
    await expect(restoreSharedCorrections(conflicting, size, 'layer', read, guard)).rejects.toThrow('geometry');
    expect(read).not.toHaveBeenCalled();
  });

  it('converts legacy local recipes to a stable identity without allocating mask assets', async () => {
    const recipe = defaultAdvancedCorrection();
    const stage = vi.fn(async () => {});
    const first = await stageSharedCorrections({ version: 1, enabled: true, recipe }, size, 'layer', stage, guard);
    const second = await stageSharedCorrections({ version: 1, enabled: true, recipe }, size, 'layer', stage, guard);
    expect(first).toEqual(second);
    expect(first.records).toHaveLength(1);
    expect(first.records[0]!.id).toMatch(/^[a-f0-9]{32}$/);
    expect(stage).not.toHaveBeenCalled();
  });

  it('rejects stale revision during staging and restoration', async () => {
    let current = true;
    const check = () => {
      if (!current) throw new Error('Stale revision');
    };
    const stage = vi.fn(async () => {
      current = false;
    });
    await expect(stageSharedCorrections(stack(), size, 'layer', stage, check)).rejects.toThrow('Stale revision');
    expect(stage).toHaveBeenCalledOnce();
    const shared = await stageSharedCorrections(stack(), size, 'layer', async () => {}, guard);
    current = true;
    const read = vi.fn(async () => {
      current = false;
      return new Uint8Array(16);
    });
    await expect(restoreSharedCorrections(shared, size, 'layer', read, check)).rejects.toThrow('Stale revision');
    expect(read).toHaveBeenCalledOnce();
  });
});
