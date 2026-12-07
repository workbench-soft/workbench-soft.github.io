import { describe, expect, it } from 'vitest';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe';
import { calculatePreviewFrames } from './color-correction-preview-job';
import { calculateScopePreview } from './color-correction-scope-job';
import { admitPreviewPixels, admitScopeResult } from './color-correction-worker-replies';

const source = { pixels: Uint8ClampedArray.from([120, 80, 40, 255]), width: 1, height: 1 };
const view = { settings: defaultAdvancedCorrection(), enabled: false };

describe('Paint P25 preview worker reply admission', () => {
  it('admits the requested frames and rejects missing, extra or invalid buffers', () => {
    const request = { after: view };
    const result = calculatePreviewFrames(source, request);
    expect(admitPreviewPixels(source, request, result)).toBe(true);
    expect(admitPreviewPixels(source, request, null)).toBe(false);
    expect(admitPreviewPixels(source, request, {})).toBe(false);
    expect(admitPreviewPixels(source, request, { after: new Uint8ClampedArray(3) })).toBe(false);
    expect(admitPreviewPixels(source, request, { after: new Uint8Array(4) })).toBe(false);
    expect(admitPreviewPixels(source, request, { ...result, before: source.pixels })).toBe(false);
    expect(admitPreviewPixels(source, { before: view, after: view }, result)).toBe(false);
  });
});

describe('Paint P25 scope worker reply admission', () => {
  it('admits real scopes and rejects malformed counts, lengths and density samples', () => {
    const result = calculateScopePreview(source, view);
    expect(admitScopeResult(source, view, result)).toBe(true);
    expect(admitScopeResult(source, view, { ...result, coveredPixels: Number.NaN })).toBe(false);
    expect(admitScopeResult(source, view, { ...result, coveredPixels: 2 })).toBe(false);
    expect(admitScopeResult(source, view, { ...result, clipping: {} })).toBe(false);
    expect(admitScopeResult(source, view, { ...result, waveform: new Float64Array(1) })).toBe(false);
    expect(admitScopeResult(source, view, { ...result, histograms: {} })).toBe(false);
    result.parade.blue[0] = Number.POSITIVE_INFINITY;
    expect(admitScopeResult(source, view, result)).toBe(false);
    result.parade.blue[0] = -1;
    expect(admitScopeResult(source, view, result)).toBe(false);
  });

  it('rejects missing mass in every density family even when each bin is individually valid', () => {
    const result = calculateScopePreview(source, view);
    const empty = (array: Float64Array) => new Float64Array(array.length);
    const invalid = [
      { ...result, histograms: { ...result.histograms, luma: empty(result.histograms.luma) } },
      { ...result, parade: { ...result.parade, green: empty(result.parade.green) } },
      { ...result, waveform: empty(result.waveform) },
      { ...result, vectorscope: empty(result.vectorscope) },
      { ...result, coveredPixels: 0 },
    ];
    for (const reply of invalid) expect(admitScopeResult(source, view, reply)).toBe(false);
  });

  it('bounds clipping by actual covered pixels and its parent channels', () => {
    const masked = {
      pixels: Uint8ClampedArray.from([0, 0, 0, 128, 255, 255, 255, 255]),
      width: 2,
      height: 1,
      mask: Uint8Array.from([128, 64]),
    };
    const result = calculateScopePreview(masked, view);
    expect(admitScopeResult(masked, view, result)).toBe(true);
    const invalid = [
      { ...result.clipping, channelLow: 1 },
      { ...result.clipping, channelLow: 0 },
      { ...result.clipping, channelHigh: 0 },
      {
        black: result.coveredPixels,
        white: result.coveredPixels,
        channelLow: result.coveredPixels,
        channelHigh: result.coveredPixels,
      },
    ];
    for (const clipping of invalid) {
      expect(admitScopeResult(masked, view, { ...result, clipping })).toBe(false);
    }
  });

  it('admits empty coverage and fractional weights accumulated in different bin orders', () => {
    const empty = { ...source, mask: new Uint8Array(1) };
    expect(admitScopeResult(empty, view, calculateScopePreview(empty, view))).toBe(true);
    const width = 257;
    const height = 193;
    const pixels = Uint8ClampedArray.from({ length: width * height * 4 }, (_, i) => (i * 37 + 13) % 256);
    const mask = Uint8Array.from({ length: width * height }, (_, i) => (i * 17) % 256);
    const masked = { width, height, pixels, mask };
    const result = calculateScopePreview(masked, view);
    expect(admitScopeResult(masked, view, result)).toBe(true);
    result.vectorscope[0] += 0.01;
    expect(admitScopeResult(masked, view, result)).toBe(false);
  });
});
