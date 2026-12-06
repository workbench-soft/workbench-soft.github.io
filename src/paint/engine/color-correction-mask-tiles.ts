import { correctionMaskPixels } from './color-correction-mask.js';
import type { CorrectionMask } from './color-correction-mask.js';

type Region = { x: number; y: number; w: number; h: number };

// Copies only the requested tile, leaving all pixels outside the mask at zero.
export function correctionMaskTile(mask: CorrectionMask, region: Region): Uint8Array {
  const { x, y, w, h } = region;
  if (
    ![x, y, w, h].every(Number.isSafeInteger) || x < 0 || y < 0 ||
    w < 1 || h < 1 || w * h > 65_536
  ) throw new RangeError('Invalid correction mask tile.');
  const tile = new Uint8Array(w * h);
  const left = Math.max(x, mask.x);
  const top = Math.max(y, mask.y);
  const right = Math.min(x + w, mask.x + mask.width);
  const bottom = Math.min(y + h, mask.y + mask.height);
  if (left >= right || top >= bottom) return tile;
  const pixels = correctionMaskPixels(mask);
  for (let row = top; row < bottom; row++) {
    const start = (row - mask.y) * mask.width + left - mask.x;
    const target = (row - y) * w + left - x;
    tile.set(pixels.subarray(start, start + right - left), target);
  }
  return tile;
}
