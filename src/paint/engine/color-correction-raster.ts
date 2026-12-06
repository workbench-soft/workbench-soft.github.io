import { isNeutralCorrection } from './color-correction-schema.js';
import type { CorrectionRecipe } from './color-correction-advanced-types.js';
import { basicCorrection, validateCorrectionRecipe } from './color-correction-recipe.js';
import { compileAdvancedCorrection } from './color-correction-advanced-render.js';
import { correctLinearRgb } from './color-correction-tone.js';
import { linearToSrgb8, srgbToLinear } from './color-correction-space.js';

/** Read a fresh original RGBA for every preview; mask is coverage from 0 to 255. */
export function renderColorCorrection(
  source: Uint8ClampedArray,
  settings: CorrectionRecipe,
  mask?: Uint8Array | Uint8ClampedArray,
  output?: Uint8ClampedArray,
) {
  const validated = validateCorrectionRecipe(settings);
  const basic = basicCorrection(validated);
  const advanced = validated.version === 2 ? compileAdvancedCorrection(validated.advanced) : undefined;
  if (source.length % 4 || source.length / 4 > 8_000_000) throw new RangeError('Invalid source raster size.');
  if (mask && mask.length !== source.length / 4) throw new RangeError('Mask dimensions do not match the raster.');
  const result = output ?? new Uint8ClampedArray(source.length);
  if (result.length !== source.length || result.buffer === source.buffer || (mask && result.buffer === mask.buffer)) {
    throw new RangeError('A separate, equal-size output buffer is required.');
  }
  result.set(source);
  const neutral = isNeutralCorrection(basic);
  if (!validated.strength || (neutral && !advanced)) return result;
  const rgb = new Float64Array(3);
  for (let index = 0, pixel = 0; index < source.length; index += 4, pixel++) {
    if (!source[index + 3]) continue;
    const amount = (validated.strength / 100) * (mask ? mask[pixel] / 255 : 1);
    if (!amount) continue;
    for (let channel = 0; channel < 3; channel++) rgb[channel] = srgbToLinear[source[index + channel]];
    if (!neutral) correctLinearRgb(rgb, validated.values);
    advanced?.(rgb);
    for (let channel = 0; channel < 3; channel++) {
      const original = srgbToLinear[source[index + channel]];
      result[index + channel] = linearToSrgb8(original + (rgb[channel] - original) * amount);
    }
  }
  return result;
}
