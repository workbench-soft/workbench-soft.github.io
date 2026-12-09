import assert from 'node:assert/strict';
import { linear } from './paint-browser-auto-photography-fixtures.mjs';

const linearBytes = Array.from({ length: 256 }, (_, byte) => linear(byte));
const round = (value) => Number(value.toFixed(5));

function tone(pixels) {
  const luminance = [];
  let chroma = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b] = [linearBytes[pixels[i]], linearBytes[pixels[i + 1]], linearBytes[pixels[i + 2]]];
    luminance.push(r * 0.2126 + g * 0.7152 + b * 0.0722);
    chroma += Math.max(r, g, b) - Math.min(r, g, b);
  }
  luminance.sort((a, b) => a - b);
  return {
    luma10_50_90: [0.1, 0.5, 0.9].map((fraction) => round(luminance[Math.floor((luminance.length - 1) * fraction)])),
    meanLinearChroma: round(chroma / luminance.length),
  };
}

export function photoMetrics(before, after, reference) {
  let clippedHigh = 0;
  let clippedLow = 0;
  let errorBefore = 0;
  let errorAfter = 0;
  let neutralCount = 0;
  let neutralErrorBefore = 0;
  let neutralErrorAfter = 0;
  const relativeChroma = (r, g, b) => (Math.max(r, g, b) - Math.min(r, g, b)) / Math.max(1e-9, r + g + b);
  const chromaAt = (pixels, i) =>
    relativeChroma(linearBytes[pixels[i]], linearBytes[pixels[i + 1]], linearBytes[pixels[i + 2]]);
  for (let i = 0; i < before.length; i += 4) {
    assert.equal(after[i + 3], before[i + 3], 'Auto preserves alpha');
    const neutral = chromaAt(reference, i);
    if (neutral < 0.035 && reference[i] > 32 && reference[i] < 240) {
      neutralCount++;
      neutralErrorBefore += Math.abs(chromaAt(before, i) - neutral);
      neutralErrorAfter += Math.abs(chromaAt(after, i) - neutral);
    }
    for (let channel = i; channel < i + 3; channel++) {
      const input = before[channel],
        output = after[channel],
        target = reference[channel];
      clippedHigh += Number(input < 255 && output === 255);
      clippedLow += Number(input > 0 && output === 0);
      errorBefore += Math.abs(input - target);
      errorAfter += Math.abs(output - target);
    }
  }
  const channels = (before.length / 4) * 3;
  return {
    before: tone(before),
    after: tone(after),
    reference: tone(reference),
    meanErrorToReference: [round(errorBefore / channels), round(errorAfter / channels)],
    neutralReferencePixels: neutralCount,
    relativeChromaErrorAtReferenceNeutrals: neutralCount
      ? [round(neutralErrorBefore / neutralCount), round(neutralErrorAfter / neutralCount)]
      : null,
    newlyClippedHighChannels: clippedHigh,
    newlyClippedLowChannels: clippedLow,
  };
}
