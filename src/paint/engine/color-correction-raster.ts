import { photoFilter } from './color-correction-photo-filter.js';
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
  width = source.length / 4,
) {
  const validated = validateCorrectionRecipe(settings);
  const basic = basicCorrection(validated);
  const advanced = validated.version === 2 ? compileAdvancedCorrection(validated.advanced) : undefined;
  if (source.length % 4 || source.length / 4 > 8_000_000) throw new RangeError('Invalid correction raster.');
  if (mask && mask.length !== source.length / 4) throw new RangeError('Invalid correction mask.');
  const result = output ?? new Uint8ClampedArray(source.length);
  if (result.length !== source.length || result.buffer === source.buffer || (mask && result.buffer === mask.buffer)) {
    throw new RangeError('Invalid correction output buffer.');
  }
  result.set(source);
  const neutral = isNeutralCorrection(basic);
  const style = validated.version === 2 ? validated.advanced.photo : undefined;
  if (!validated.strength || (neutral && !advanced && !style?.amount)) return result;
  const photo = style?.amount ? photoFilter(source, width, style, mask) : undefined;
  const rgb = new Float64Array(3);
  for (let index = 0, pixel = 0; index < source.length; index += 4, pixel++) {
    if (!source[index + 3]) continue;
    const amount = (validated.strength / 100) * (mask ? mask[pixel] / 255 : 1);
    if (!amount) continue;
    for (let channel = 0; channel < 3; channel++) rgb[channel] = srgbToLinear[source[index + channel]];
    if (!neutral) correctLinearRgb(rgb, validated.values);
    advanced?.(rgb);
    photo?.(rgb, pixel);
    for (let channel = 0; channel < 3; channel++) {
      const original = srgbToLinear[source[index + channel]];
      let shift = (rgb[channel] - original) * amount;
      if (photo) {
        // Compress the final third of available headroom, including global edits.
        const room = shift > 0 ? srgbToLinear[254] - original : original - srgbToLinear[1];
        if (room <= 0) shift = 0;
        const knee = room * 0.65;
        const excess = Math.abs(shift) - knee;
        if (room > 0 && excess > 0) shift = Math.sign(shift) * (knee + excess / (1 + excess / (room - knee)));
      }
      result[index + channel] = linearToSrgb8(original + shift);
    }
  }
  return result;
}
