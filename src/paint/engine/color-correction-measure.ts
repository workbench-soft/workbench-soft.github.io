import { recordCastEvidence, type CastEvidence } from './color-correction-cast.js';
import { luminance, srgbToLinear } from './color-correction-space.js';

export type CorrectionMetrics = {
  count: number;
  low: number;
  median: number;
  high: number;
  nearWhite: number;
  peak99: number;
  peakUnclipped: number;
  peakUnclippedRgb: readonly number[];
  neutralCount: number;
  castEvidence: CastEvidence;
  neutralRed: number;
  neutralGreen: number;
  neutralBlue: number;
  meanChroma: number;
};

function percentile(histogram: Float64Array, total: number, fraction: number) {
  const target = total * fraction;
  let count = 0;
  for (let bin = 0; bin < histogram.length; bin++) {
    count += histogram[bin];
    if (count >= target) return bin / 255;
  }
  return 1;
}

export function measureColorCorrection(
  source: Uint8ClampedArray,
  mask?: Uint8Array | Uint8ClampedArray,
): CorrectionMetrics {
  if (source.length % 4 || source.length / 4 > 8_000_000) throw new RangeError('Invalid image dimensions.');
  if (mask && mask.length !== source.length / 4) throw new RangeError('Invalid analysis mask.');
  const histogram = new Float64Array(256);
  const peakHistogram = new Float64Array(256);
  const pixels = source.length / 4;
  const sampleCount = Math.min(pixels, 16384);
  let random = 0x9e3779b9;
  let count = 0;
  const peakUnclipped = [0, 0, 0];
  let neutralCount = 0;
  const castEvidence: CastEvidence = { warm: 0, cool: 0, green: 0, magenta: 0 };
  let neutralRed = 0;
  let neutralGreen = 0;
  let neutralBlue = 0;
  let chroma = 0;
  for (let sample = 0; sample < sampleCount; sample++) {
    let pixel = sample;
    if (pixels > sampleCount) {
      // Jitter one sample per disjoint stratum to avoid aliasing repeating detail or masks.
      const start = Math.floor((sample * pixels) / sampleCount);
      const end = Math.floor(((sample + 1) * pixels) / sampleCount);
      random ^= random << 13;
      random ^= random >>> 17;
      random ^= random << 5;
      pixel = start + ((random >>> 0) % (end - start));
    }
    const i = pixel * 4;
    const weight = (source[i + 3] / 255) * (mask ? mask[pixel] / 255 : 1);
    if (weight < 0.01) continue;
    const red = srgbToLinear[source[i]],
      green = srgbToLinear[source[i + 1]],
      blue = srgbToLinear[source[i + 2]];
    const luma = luminance(red, green, blue);
    histogram[Math.max(0, Math.min(255, Math.round(luma * 255)))] += weight;
    peakHistogram[Math.max(source[i], source[i + 1], source[i + 2])] += weight;
    for (let channel = 0; channel < 3; channel++)
      if (source[i + channel] < 255) peakUnclipped[channel] = Math.max(peakUnclipped[channel], source[i + channel]);
    count += weight;
    const range = Math.max(red, green, blue) - Math.min(red, green, blue);
    chroma += range * weight;
    if (luma > 0.08 && luma < 0.82 && range < 0.09) {
      neutralRed += red * weight;
      neutralGreen += green * weight;
      neutralBlue += blue * weight;
      neutralCount += weight;
      recordCastEvidence(castEvidence, red, green, blue, weight);
    }
  }
  const divisor = neutralCount || 1;
  return {
    count,
    low: percentile(histogram, count, 0.1),
    median: percentile(histogram, count, 0.5),
    high: percentile(histogram, count, 0.9),
    nearWhite: percentile(histogram, count, 0.99),
    peak99: srgbToLinear[Math.round(percentile(peakHistogram, count, 0.99) * 255)],
    peakUnclipped: srgbToLinear[Math.max(...peakUnclipped)],
    peakUnclippedRgb: peakUnclipped.map((value) => srgbToLinear[value]),
    neutralCount,
    castEvidence,
    neutralRed: neutralRed / divisor,
    neutralGreen: neutralGreen / divisor,
    neutralBlue: neutralBlue / divisor,
    meanChroma: chroma / (count || 1),
  };
}
