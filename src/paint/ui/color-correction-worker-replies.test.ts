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
});
