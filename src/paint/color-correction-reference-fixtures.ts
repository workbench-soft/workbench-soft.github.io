import { proposeAutoCorrection } from './engine/color-correction-auto';
import { renderColorCorrection } from './engine/color-correction-raster';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import { srgbToLinear } from './engine/color-correction-space';

export function ramp(low: number, high: number, cast: readonly number[] = [0, 0, 0]) {
  const pixels = new Uint8ClampedArray(1024);
  for (let i = 0; i < 256; i++) {
    const shade = low + Math.round(((high - low) * i) / 255);
    pixels.set([shade + cast[0], shade + cast[1], shade + cast[2], 255], i * 4);
  }
  return pixels;
}

export function renderAuto(source: Uint8ClampedArray, mask?: Uint8Array) {
  const { proposed } = proposeAutoCorrection(source, undefined, new Set(), mask);
  return {
    proposed,
    pixels: renderColorCorrection(source, { ...defaultAdvancedCorrection(), values: proposed.values }, mask),
  };
}

export function meanError(source: Uint8ClampedArray, reference: Uint8ClampedArray) {
  let total = 0;
  for (let i = 0; i < source.length; i += 4) {
    for (let c = 0; c < 3; c++) total += Math.abs(source[i + c] - reference[i + c]);
  }
  return total / ((source.length / 4) * 3);
}

export function relativeChroma(pixels: Uint8ClampedArray) {
  let total = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const r = srgbToLinear[pixels[i]],
      g = srgbToLinear[pixels[i + 1]],
      b = srgbToLinear[pixels[i + 2]];
    total += (Math.max(r, g, b) - Math.min(r, g, b)) / Math.max(1e-12, r + g + b);
  }
  return total / (pixels.length / 4);
}
