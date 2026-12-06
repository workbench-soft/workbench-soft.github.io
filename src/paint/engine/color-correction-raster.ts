import { isNeutralCorrection, validateCorrection } from './color-correction-schema.js';
import type { CorrectionSettings } from './color-correction-schema.js';
import { correctLinearRgb } from './color-correction-tone.js';
import { linearToSrgb8, srgbToLinear } from './color-correction-space.js';

/** Read a fresh original RGBA for every preview; mask is coverage from 0 to 255. */
export function renderColorCorrection(
  source: Uint8ClampedArray,
  settings: CorrectionSettings,
  mask?: Uint8Array | Uint8ClampedArray,
  output?: Uint8ClampedArray,
) {
  const validated = validateCorrection(settings);
  if (source.length % 4 || source.length / 4 > 8_000_000) throw new RangeError('Invalid source raster size.');
  if (mask && mask.length !== source.length / 4) throw new RangeError('Mask dimensions do not match the raster.');
  const result = output ?? new Uint8ClampedArray(source.length);
  if (result.length !== source.length || result.buffer === source.buffer || (mask && result.buffer === mask.buffer)) {
    throw new RangeError('A separate, equal-size output buffer is required.');
  }
  result.set(source);
  if (isNeutralCorrection(validated)) return result;
  const rgb = new Float64Array(3);
  for (let index = 0, pixel = 0; index < source.length; index += 4, pixel++) {
    if (!source[index + 3]) continue;
    const amount = (validated.strength / 100) * (mask ? mask[pixel] / 255 : 1);
    if (!amount) continue;
    for (let channel = 0; channel < 3; channel++) rgb[channel] = srgbToLinear[source[index + channel]];
    correctLinearRgb(rgb, validated.values);
    for (let channel = 0; channel < 3; channel++) {
      const original = srgbToLinear[source[index + channel]];
      result[index + channel] = linearToSrgb8(original + (rgb[channel] - original) * amount);
    }
  }
  return result;
}
