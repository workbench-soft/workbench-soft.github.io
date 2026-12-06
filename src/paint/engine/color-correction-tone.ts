import type { CorrectionValues } from './color-correction-schema.js';
import { luminance, smoothstep } from './color-correction-space.js';

// All tonal work uses linear-light RGB from the original, never a prior 8-bit preview.
export function correctLinearRgb(rgb: Float64Array, values: CorrectionValues) {
  const gain = 2 ** values.exposure;
  const contrast = 1 + values.contrast * 0.007;
  const brightness = values.brightness * 0.0018;
  for (let channel = 0; channel < 3; channel++) rgb[channel] *= gain;
  const light = luminance(rgb[0], rgb[1], rgb[2]);
  const shadowWeight = 1 - smoothstep(0.04, 0.52, light);
  const highlightWeight = smoothstep(0.36, 0.91, light);
  const blackWeight = 1 - smoothstep(0.01, 0.27, light);
  const whiteWeight = smoothstep(0.72, 0.99, light);
  const offset =
    brightness +
    values.shadows * 0.0015 * shadowWeight +
    values.highlights * 0.0015 * highlightWeight +
    values.blacks * 0.0009 * blackWeight +
    values.whites * 0.0009 * whiteWeight;
  for (let channel = 0; channel < 3; channel++) {
    rgb[channel] = (rgb[channel] - 0.18) * contrast + 0.18 + offset;
  }
  const temperature = values.temperature * 0.0015;
  const tint = values.tint * 0.0012;
  rgb[0] *= 1 + temperature - tint * 0.3;
  rgb[1] *= 1 + tint;
  rgb[2] *= 1 - temperature - tint * 0.3;
  const luma = luminance(rgb[0], rgb[1], rgb[2]);
  const spread = Math.max(rgb[0], rgb[1], rgb[2]) - Math.min(rgb[0], rgb[1], rgb[2]);
  const factor = 1 + values.saturation * 0.008 + values.vibrance * 0.006 * (1 - Math.min(1, spread));
  for (let channel = 0; channel < 3; channel++) rgb[channel] = luma + factor * (rgb[channel] - luma);
}
