import { describe, expect, it } from 'vitest';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe';
import { acceptPreviewFrames, planPreviewFrames, previewFrame } from './color-correction-preview-frames';
import { calculatePreviewFrames } from './color-correction-preview-job';

describe('P25 stale preview prevention', () => {
  it('does not present cached pixels from an older recipe as a newer render', () => {
    const source = {
      pixels: Uint8ClampedArray.from([50, 100, 150, 255]),
      width: 1,
      height: 1,
    };
    const oldSettings = defaultAdvancedCorrection();
    oldSettings.values.exposure = 1;
    const nextSettings = defaultAdvancedCorrection();
    nextSettings.values.exposure = -1;
    const oldView = { settings: oldSettings, enabled: true };
    const nextView = { settings: nextSettings, enabled: true };
    const oldPlan = planPreviewFrames({}, oldView, oldView);
    const cached = acceptPreviewFrames(
      oldPlan.frames,
      oldPlan.request,
      calculatePreviewFrames(source, oldPlan.request),
    );
    const next = planPreviewFrames(cached, nextView, nextView);
    const pending = previewFrame(next.frames, 'after', nextView, source.pixels);
    expect(pending.ready).toBe(false);
    expect(pending.pixels).toEqual(source.pixels);
    expect(pending.pixels).not.toEqual(cached.after?.pixels);
    const resolved = acceptPreviewFrames(
      next.frames,
      next.request,
      calculatePreviewFrames(source, next.request),
    );
    expect(previewFrame(resolved, 'after', nextView, source.pixels).ready).toBe(true);
    expect(previewFrame(resolved, 'after', nextView, source.pixels).pixels).not.toEqual(source.pixels);
  });

  it('refuses stale corrected pixels on failed work and shares valid pixels across sides', () => {
    const original = Uint8ClampedArray.from([90, 110, 130, 255]);
    const first = { settings: defaultAdvancedCorrection(), enabled: true };
    const second = { settings: defaultAdvancedCorrection(), enabled: true };
    second.settings.values.exposure = 2;
    const cached = { after: { view: first, pixels: Uint8ClampedArray.from([200, 220, 240, 255]) } };
    expect(previewFrame(cached, 'before', first, original).pixels).toBe(cached.after.pixels);
    expect(previewFrame(cached, 'after', second, original)).toEqual({ pixels: original, ready: false });
    expect(previewFrame(cached, 'after', { ...second, enabled: false }, original))
      .toEqual({ pixels: original, ready: true });
  });
});
