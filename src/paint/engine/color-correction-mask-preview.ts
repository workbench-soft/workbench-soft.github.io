import { correctionMaskPixels } from './color-correction-mask.js';
import type { CorrectionMask } from './color-correction-mask.js';

type Size = { width: number; height: number };

export function correctionMaskPreview(mask: CorrectionMask, image: Size, preview: Size): Uint8Array {
  const { width, height } = preview;
  if (
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    width < 1 ||
    height < 1 ||
    width * height > 512 * 512 ||
    image.width < 1 ||
    image.height < 1
  )
    throw new RangeError('Invalid correction mask preview size.');
  const coverage = correctionMaskPixels(mask);
  const output = new Uint8Array(width * height);
  function sample(x: number, y: number) {
    const column = x - mask.x;
    const row = y - mask.y;
    return column < 0 || row < 0 || column >= mask.width || row >= mask.height
      ? 0
      : coverage[row * mask.width + column];
  }
  for (let y = 0; y < height; y++) {
    const sourceY = ((y + 0.5) * image.height) / height - 0.5;
    const top = Math.floor(sourceY),
      dy = sourceY - top;
    for (let x = 0; x < width; x++) {
      const sourceX = ((x + 0.5) * image.width) / width - 0.5;
      const left = Math.floor(sourceX),
        dx = sourceX - left;
      const upper = sample(left, top) * (1 - dx) + sample(left + 1, top) * dx;
      const lower = sample(left, top + 1) * (1 - dx) + sample(left + 1, top + 1) * dx;
      output[y * width + x] = Math.round(upper * (1 - dy) + lower * dy);
    }
  }
  return output;
}
