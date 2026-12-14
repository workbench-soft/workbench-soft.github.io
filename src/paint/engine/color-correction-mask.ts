import { correctionFields } from './color-correction-schema.js';

export type CorrectionMask = {
  format: 'alpha8';
  x: number;
  y: number;
  width: number;
  height: number;
  data: string;
};
type Size = { width: number; height: number };
const maxPixels = 8_000_000;
const pixelsByMask = new WeakMap<CorrectionMask, Uint8Array>();
const integer = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value);

function checkBounds(value: Record<string, unknown>, size?: Size) {
  const { x, y, width, height } = value;
  if (
    !integer(x) ||
    !integer(y) ||
    !integer(width) ||
    !integer(height) ||
    x < 0 ||
    y < 0 ||
    width < 1 ||
    height < 1 ||
    width * height > maxPixels ||
    x + width > 8192 ||
    y + height > 8192 ||
    (size && (x + width > size.width || y + height > size.height))
  )
    throw new RangeError('Invalid correction mask bounds.');
}

export function validateCorrectionMask(value: unknown, size?: Size): CorrectionMask {
  if (!correctionFields(value, ['format', 'x', 'y', 'width', 'height', 'data']))
    throw new TypeError('Invalid correction mask fields.');
  checkBounds(value, size);
  const { format, data } = value;
  const pixels = (value.width as number) * (value.height as number);
  if (
    format !== 'alpha8' ||
    typeof data !== 'string' ||
    data.length !== Math.ceil(pixels / 3) * 4 ||
    !/^[A-Za-z0-9+/]*={0,2}$/.test(data)
  )
    throw new TypeError('Invalid correction mask encoding.');
  // With the alphabet and encoded length checked, padding fixes the decoded byte count.
  const padding = data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0;
  if ((data.length / 4) * 3 - padding !== pixels) throw new RangeError('Invalid correction mask encoding.');
  return Object.freeze(value as CorrectionMask);
}

export function encodeCorrectionMask(
  bounds: { x: number; y: number; width: number; height: number },
  alpha: Uint8Array | Uint8ClampedArray,
  size?: Size,
): CorrectionMask {
  checkBounds(bounds, size);
  if (alpha.length !== bounds.width * bounds.height) throw new RangeError('Invalid correction mask pixels.');
  let binary = '';
  for (let start = 0; start < alpha.length; start += 8192)
    binary += String.fromCharCode(...alpha.subarray(start, start + 8192));
  const mask = Object.freeze({ ...bounds, format: 'alpha8' as const, data: btoa(binary) });
  pixelsByMask.set(mask, Uint8Array.from(alpha));
  return mask;
}

export function correctionMaskPixels(mask: CorrectionMask): Uint8Array {
  const known = pixelsByMask.get(mask);
  if (known) return known;
  validateCorrectionMask(mask);
  const binary = atob(mask.data);
  const pixels = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  pixelsByMask.set(mask, pixels);
  return pixels;
}
