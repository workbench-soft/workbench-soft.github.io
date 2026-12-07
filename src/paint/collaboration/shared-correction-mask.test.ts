import { describe, expect, it } from 'vitest';
import { correctionMaskPixels, encodeCorrectionMask } from '../engine/color-correction-mask';
import { documentV2AssetId } from './document-v2-asset';
import {
  restoreCorrectionMaskAsset,
  stageCorrectionMaskAsset,
  validateSharedCorrectionMask,
} from './shared-correction-mask';

const size = { width: 8, height: 6 };
const bounds = { x: 2, y: 1, width: 2, height: 2 };

function mask() {
  return encodeCorrectionMask(bounds, Uint8Array.of(0, 64, 128, 255), size);
}

describe('Paint P25 private feather coverage assets', () => {
  it('preserves exact partial alpha in the existing geometry-bound RGBA domain', async () => {
    const source = mask();
    const staged = await stageCorrectionMaskAsset(source, size);
    expect(staged.bytes).toEqual(Uint8Array.of(0, 0, 0, 0, 0, 0, 0, 64, 0, 0, 0, 128, 0, 0, 0, 255));
    const geometry = { width: 2, height: 2, kind: 'rgba' as const };
    expect(staged.ref.asset).toBe(await documentV2AssetId(geometry, staged.contentHash));
    expect(staged.ref.asset).not.toBe(await documentV2AssetId({ ...geometry, kind: 'mask' }, staged.contentHash));
    const restored = await restoreCorrectionMaskAsset(staged.ref, size, staged.bytes);
    expect(restored).toEqual(source);
    expect(correctionMaskPixels(restored)).toEqual(Uint8Array.of(0, 64, 128, 255));
  });

  it('deduplicates identical coverage regardless of target placement but binds geometry', async () => {
    const staged = await stageCorrectionMaskAsset(mask(), size);
    const moved = encodeCorrectionMask({ ...bounds, x: 0 }, Uint8Array.of(0, 64, 128, 255), size);
    const reshaped = encodeCorrectionMask({ x: 0, y: 0, width: 4, height: 1 }, Uint8Array.of(0, 64, 128, 255), size);
    expect((await stageCorrectionMaskAsset(moved, size)).ref.asset).toBe(staged.ref.asset);
    expect((await stageCorrectionMaskAsset(reshaped, size)).ref.asset).not.toBe(staged.ref.asset);
    const restored = await restoreCorrectionMaskAsset({ ...staged.ref, x: 0 }, size, staged.bytes);
    expect(restored).toEqual(moved);
  });

  it('rejects changed bytes, wrong geometry, truncation and inline mask payloads', async () => {
    const staged = await stageCorrectionMaskAsset(mask(), size);
    const corrupt = staged.bytes.slice();
    corrupt[7] = 65;
    await expect(restoreCorrectionMaskAsset(staged.ref, size, corrupt)).rejects.toThrow('identity mismatch');
    await expect(restoreCorrectionMaskAsset(staged.ref, size, corrupt.subarray(1))).rejects.toThrow('asset length');
    await expect(
      restoreCorrectionMaskAsset({ ...staged.ref, width: 4, height: 1 }, size, staged.bytes),
    ).rejects.toThrow('identity mismatch');
    expect(() => validateSharedCorrectionMask({ ...staged.ref, x: 7 }, size)).toThrow('mask bounds');
    expect(() => validateSharedCorrectionMask({ ...staged.ref, data: 'AAAA' }, size)).toThrow('mask fields');
    expect(() => validateSharedCorrectionMask(staged.ref, { width: NaN, height: 6 })).toThrow();
  });

  it('rejects noncanonical RGB even when the asset has a valid domain digest', async () => {
    const staged = await stageCorrectionMaskAsset(mask(), size);
    const bytes = staged.bytes.slice();
    bytes[0] = 1;
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    const hash = Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
    const asset = await documentV2AssetId({ kind: 'rgba', width: 2, height: 2 }, hash);
    await expect(restoreCorrectionMaskAsset({ ...staged.ref, asset }, size, bytes)).rejects.toThrow('asset channels');
  });
});
