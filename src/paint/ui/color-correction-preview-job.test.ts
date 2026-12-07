import { describe, expect, it } from 'vitest';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe';
import { renderColorCorrection } from '../engine/color-correction-raster';
import { calculatePreviewFrames, previewTransfers } from './color-correction-preview-job';
import { acceptPreviewFrames, planPreviewFrames, previewFrame } from './color-correction-preview-frames';

const fixture = () => ({
  pixels: Uint8ClampedArray.from([140, 130, 120, 255, 24, 45, 64, 0]),
  width: 2,
  height: 1,
});

describe('P25 preview worker pixels', () => {
  it('matches the deterministic renderer and never transfers the original buffer', () => {
    const source = fixture();
    const settings = defaultAdvancedCorrection();
    settings.values.exposure = 1;
    const view = { settings, enabled: true };
    const result = calculatePreviewFrames(source, { after: view });
    expect(result.before).toBeUndefined();
    expect(result.after).toEqual(renderColorCorrection(source.pixels, settings));
    expect(result.after?.buffer).not.toBe(source.pixels.buffer);
    expect(previewTransfers(result)).toEqual([result.after?.buffer]);
    expect(source.pixels).toEqual(fixture().pixels);
  });

  it('renders a shared before/after view only once and transfers its buffer once', () => {
    const source = fixture();
    const settings = defaultAdvancedCorrection();
    const view = { settings, enabled: true };
    const result = calculatePreviewFrames(source, { before: view, after: { ...view } });
    expect(result.before).toBe(result.after);
    expect(previewTransfers(result)).toHaveLength(1);
    const disabled = calculatePreviewFrames(source, { after: { settings, enabled: false } });
    expect(disabled.after).toEqual(source.pixels);
    expect(disabled.after?.buffer).not.toBe(source.pixels.buffer);
  });
});

describe('P25 bounded comparison frame slots', () => {
  it('keeps the previous frame during an update and promotes a matching After to Before', () => {
    const source = fixture();
    const initial = { settings: defaultAdvancedCorrection(), enabled: true };
    const manual = { settings: defaultAdvancedCorrection(), enabled: true };
    manual.settings.values.exposure = 0.7;
    const auto = { settings: defaultAdvancedCorrection(), enabled: true };
    auto.settings.values.exposure = 1;
    const first = planPreviewFrames({}, initial, manual);
    const frames = acceptPreviewFrames(first.frames, first.request, calculatePreviewFrames(source, first.request));
    const next = planPreviewFrames(frames, manual, auto);
    expect(next.request.before).toBeUndefined();
    expect(next.request.after).toBe(auto);
    expect(next.frames.before).toBe(frames.after);
    expect(previewFrame(next.frames, 'before', manual, source.pixels).ready).toBe(true);
    expect(previewFrame(next.frames, 'after', auto, source.pixels).ready).toBe(false);
    const completed = acceptPreviewFrames(next.frames, next.request, calculatePreviewFrames(source, next.request));
    expect(previewFrame(completed, 'after', auto, source.pixels).pixels).toEqual(
      renderColorCorrection(source.pixels, auto.settings),
    );
    expect(completed.before).toBe(frames.after);
  });

  it('uses original pixels immediately for disabled correction and requests no rendering', () => {
    const source = fixture();
    const disabled = { settings: defaultAdvancedCorrection(), enabled: false };
    const plan = planPreviewFrames({}, disabled, disabled);
    expect(plan.request).toEqual({ before: undefined, after: undefined });
    expect(previewFrame(plan.frames, 'after', disabled, source.pixels)).toEqual({
      pixels: source.pixels,
      ready: true,
    });
  });
});
