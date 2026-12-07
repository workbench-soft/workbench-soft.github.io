import { correctionFields } from '../engine/color-correction-schema';
import { correctionMaskPixels, encodeCorrectionMask, validateCorrectionMask } from '../engine/color-correction-mask';
import type { CorrectionMask } from '../engine/color-correction-mask';
import { documentV2AssetId } from './document-v2-asset';
import { v2Hash } from './document-v2-object';
import { validateDocumentV2Header } from './document-v2-schema';

type Size = { width: number; height: number };
export type SharedCorrectionMask = Omit<CorrectionMask, 'format' | 'data'> & {
  format: 'alpha8-rgba-v1';
  asset: string;
};

export function validateSharedCorrectionMask(value: unknown, size: Size): SharedCorrectionMask {
  validateDocumentV2Header({ version: 1, width: size.width, height: size.height });
  if (!correctionFields(value, ['format', 'asset', 'x', 'y', 'width', 'height']))
    throw new TypeError('Invalid shared correction mask fields.');
  const { format, asset, x, y, width, height } = value;
  if (format !== 'alpha8-rgba-v1' || !v2Hash(asset))
    throw new TypeError('Invalid shared correction mask identity.');
  const coordinates = [x, y, width, height];
  if (!coordinates.every((item) => typeof item === 'number' && Number.isSafeInteger(item)))
    throw new RangeError('Invalid shared correction mask bounds.');
  const bounds = { x: x as number, y: y as number, width: width as number, height: height as number };
  if (
    bounds.x < 0 ||
    bounds.y < 0 ||
    bounds.width < 1 ||
    bounds.height < 1 ||
    bounds.x + bounds.width > Math.min(8192, size.width) ||
    bounds.y + bounds.height > Math.min(8192, size.height) ||
    bounds.width * bounds.height > 8_000_000
  )
    throw new RangeError('Invalid shared correction mask bounds.');
  return { format, asset, ...bounds };
}

async function identity(bytes: Uint8Array<ArrayBuffer>, size: Size) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const contentHash = Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
  const asset = await documentV2AssetId({ kind: 'rgba', width: size.width, height: size.height }, contentHash);
  return { asset, contentHash };
}

// Existing result masks are binary. Store feather coverage in the alpha of
// canonical raw RGBA (zero RGB) so the existing immutable asset domain applies.
export async function stageCorrectionMaskAsset(value: CorrectionMask, size: Size) {
  validateDocumentV2Header({ version: 1, width: size.width, height: size.height });
  const mask = validateCorrectionMask(value, size);
  const alpha = correctionMaskPixels(mask);
  const bytes = new Uint8Array(alpha.length * 4);
  for (let index = 0; index < alpha.length; index++) bytes[index * 4 + 3] = alpha[index];
  const { x, y, width, height } = mask;
  const { asset, contentHash } = await identity(bytes, mask);
  const ref: SharedCorrectionMask = { format: 'alpha8-rgba-v1', asset, x, y, width, height };
  return { ref, bytes, contentHash };
}

// The caller fetches through the authorized immutable asset port. Verify
// geometry, the exact domain digest and canonical bytes before using coverage.
export async function restoreCorrectionMaskAsset(value: unknown, size: Size, raw: Uint8Array) {
  const ref = validateSharedCorrectionMask(value, size);
  if (raw.length !== ref.width * ref.height * 4) throw new RangeError('Invalid correction mask asset length.');
  const bytes = Uint8Array.from(raw);
  const { asset } = await identity(bytes, ref);
  if (asset !== ref.asset) throw new Error('Correction mask asset identity mismatch.');
  const alpha = new Uint8Array(ref.width * ref.height);
  for (let index = 0; index < alpha.length; index++) {
    const offset = index * 4;
    if (bytes[offset] || bytes[offset + 1] || bytes[offset + 2])
      throw new TypeError('Invalid correction mask asset channels.');
    alpha[index] = bytes[offset + 3];
  }
  const { x, y, width, height } = ref;
  return encodeCorrectionMask({ x, y, width, height }, alpha, size);
}
