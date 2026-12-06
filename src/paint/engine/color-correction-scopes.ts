import { clamp, luminance } from './color-correction-space.js';
import {
  pixelCoverage,
  scopeBins,
  scopeColumns,
  validateScopeInput,
  vectorBins,
} from './color-correction-scope-types.js';
import type { ColorScopeInput } from './color-correction-scope-types.js';

function density() {
  return new Float64Array(scopeColumns * scopeBins);
}

function histogram() {
  return new Float64Array(scopeBins);
}

// All densities are coverage-weighted. Bins are display-referred sRGB values.
export function calculateColorScopes(input: ColorScopeInput) {
  validateScopeInput(input);
  const { pixels, width, height } = input;
  const histograms = { red: histogram(), green: histogram(), blue: histogram(), luma: histogram() };
  const waveform = density();
  const parade = { red: density(), green: density(), blue: density() };
  const vectorscope = new Float64Array(vectorBins * vectorBins);
  let coveredPixels = 0;
  let blackClipping = 0;
  let whiteClipping = 0;
  let channelLow = 0;
  let channelHigh = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pixel = y * width + x;
      const weight = pixelCoverage(input, pixel);
      if (!weight) continue;
      const i = pixel * 4;
      const r = pixels[i],
        g = pixels[i + 1],
        b = pixels[i + 2];
      const yPrime = r === g && g === b ? r : luminance(r, g, b);
      const light = Math.round(yPrime);
      coveredPixels += weight;
      histograms.red[r] += weight;
      histograms.green[g] += weight;
      histograms.blue[b] += weight;
      histograms.luma[light] += weight;
      const column = Math.floor((x * scopeColumns) / width) * scopeBins;
      waveform[column + light] += weight;
      parade.red[column + r] += weight;
      parade.green[column + g] += weight;
      parade.blue[column + b] += weight;
      const cb = (b - yPrime) / (255 * 1.8556);
      const cr = (r - yPrime) / (255 * 1.5748);
      const vx = Math.round(clamp(cb + 0.5, 0, 1) * (vectorBins - 1));
      const vy = Math.round(clamp(0.5 - cr, 0, 1) * (vectorBins - 1));
      vectorscope[vy * vectorBins + vx] += weight;
      if (!r && !g && !b) blackClipping += weight;
      if (r === 255 && g === 255 && b === 255) whiteClipping += weight;
      if (!r || !g || !b) channelLow += weight;
      if (r === 255 || g === 255 || b === 255) channelHigh += weight;
    }
  }
  return {
    histograms,
    waveform,
    parade,
    vectorscope,
    coveredPixels,
    clipping: { black: blackClipping, white: whiteClipping, channelLow, channelHigh },
  };
}
