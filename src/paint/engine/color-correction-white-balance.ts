import { clamp, luminance, srgbToLinear } from './color-correction-space.js';
import { pixelCoverage, validateScopeInput } from './color-correction-scope-types.js';
import type { ColorScopeInput } from './color-correction-scope-types.js';
import { basicCorrection, validateCorrectionRecipe } from './color-correction-recipe.js';
import type { CorrectionRecipe } from './color-correction-advanced-types.js';
import { correctLinearRgb } from './color-correction-tone.js';
import type { CorrectionValues } from './color-correction-schema.js';

export type WhiteBalanceResult =
  | { ok: true; temperature: number; tint: number; sampleCount: number }
  | { ok: false; reason: 'outside' | 'transparent' | 'clipped' | 'non-neutral' };

function sampleUsable(rgb: Float64Array) {
  const light = luminance(rgb[0], rgb[1], rgb[2]);
  return (
    light >= 0.015 && light <= 0.92 && Math.min(rgb[0], rgb[1], rgb[2]) > 0 && Math.max(rgb[0], rgb[1], rgb[2]) < 1
  );
}

type SampleRejection = 'transparent' | 'clipped' | 'non-neutral';

function readSample(
  input: ColorScopeInput,
  pixel: number,
  neutral: CorrectionValues,
  rgb: Float64Array,
): SampleRejection | undefined {
  if (pixelCoverage(input, pixel) < 0.95) return 'transparent';
  for (let c = 0; c < 3; c++) {
    const value = input.pixels[pixel * 4 + c];
    if (value <= 2 || value >= 253) return 'clipped';
    rgb[c] = srgbToLinear[value];
  }
  correctLinearRgb(rgb, neutral);
  if (!sampleUsable(rgb)) return 'clipped';
  if (Math.max(rgb[0], rgb[1], rgb[2]) / Math.min(rgb[0], rgb[1], rgb[2]) > 1.8) return 'non-neutral';
}

// The picker works before advanced color stages; it never mutates the recipe.
export function sampleWhiteBalance(
  input: ColorScopeInput,
  recipe: CorrectionRecipe,
  x: number,
  y: number,
  radius = 2,
): WhiteBalanceResult {
  validateScopeInput(input);
  if (!Number.isInteger(radius) || radius < 0 || radius > 8) throw new RangeError('Invalid sample radius.');
  const { width, height } = input;
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= width || y >= height)
    return { ok: false, reason: 'outside' };
  const center = y * width + x;
  const values = basicCorrection(validateCorrectionRecipe(recipe)).values;
  const neutral = { ...values, temperature: 0, tint: 0, saturation: 0, vibrance: 0 };
  const rgb = new Float64Array(3);
  const rejected = readSample(input, center, neutral, rgb);
  if (rejected) return { ok: false, reason: rejected };
  const sum = rgb.slice();
  let count = 1;
  for (let sy = Math.max(0, y - radius); sy <= Math.min(height - 1, y + radius); sy++) {
    for (let sx = Math.max(0, x - radius); sx <= Math.min(width - 1, x + radius); sx++) {
      const pixel = sy * width + sx;
      if (pixel === center || readSample(input, pixel, neutral, rgb)) continue;
      for (let c = 0; c < 3; c++) sum[c] += rgb[c];
      count++;
    }
  }
  const [r, g, b] = sum.map((value) => value / count);
  if (Math.max(r, g, b) / Math.min(r, g, b) > 1.8) return { ok: false, reason: 'non-neutral' };
  const harmonic = (2 * r * b) / (r + b);
  const green = (harmonic - g) / (g + 0.3 * harmonic);
  const warm = ((b - r) / (r + b)) * (1 - 0.3 * green);
  return {
    ok: true,
    temperature: Math.round(clamp(warm / 0.0015, -100, 100)),
    tint: Math.round(clamp(green / 0.0012, -100, 100)),
    sampleCount: count,
  };
}
