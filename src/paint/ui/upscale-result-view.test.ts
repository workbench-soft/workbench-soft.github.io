import { describe, expect, it, vi } from 'vitest';
import { createUpscaleResultView } from '../engine/upscale-result-state';
import { drawUpscalePreview } from '../engine/upscale-result-view.js';

describe('Upscale result view', () => {
  it('retains original and enhanced references, limits opening, and releases both on clear', () => {
    const native = vi.fn();
    const view = createUpscaleResultView<{ width: number; height: number }>(native);
    const initial = view.getSnapshot();
    view.clear();
    view.compare();
    expect(view.getSnapshot()).toBe(initial);
    const original = { width: 960, height: 600 };
    const result = { width: 3840, height: 2400 };
    const listener = vi.fn();
    const stop = view.subscribe(listener);
    view.complete(result, original, 4_000_000);
    expect(view.getSnapshot()).toMatchObject({ result, original, canUse: false });
    view.compare();
    expect(view.getSnapshot().showingOriginal).toBe(true);
    expect(view.getSnapshot().result).toBe(result);
    view.compare();
    expect(view.getSnapshot().showingOriginal).toBe(false);
    view.clear();
    expect(view.getSnapshot()).toEqual(initial);
    expect(listener).toHaveBeenCalledTimes(4);
    expect(native).not.toHaveBeenCalled();
    stop();
    view.complete(original, original, 4_000_000);
    expect(view.getSnapshot().canUse).toBe(true);
    expect(native).toHaveBeenCalledOnce();
  });

  it.each([
    [4000, 2000, true],
    [4000, 2001, false],
    [8192, 1, true],
    [8193, 1, false],
    [0, 10, false],
    [1.5, 10, false],
  ])('shares the apply command size limit for %s × %s', (width, height, canUse) => {
    const view = createUpscaleResultView<{ width: number; height: number }>(vi.fn());
    const result = { width, height };
    const original = { width: 100, height: 100 };
    view.complete(result, original, 8_000_000);
    expect(view.getSnapshot()).toMatchObject({ result, original, canUse });
    view.compare();
    expect(view.getSnapshot()).toMatchObject({ result, original, canUse, showingOriginal: true });
  });

  it('draws a bounded preview and clears the pixel buffer without replacing the canvas', () => {
    const context = { imageSmoothingQuality: 'low' as ImageSmoothingQuality, drawImage: vi.fn() };
    const canvas = { width: 0, height: 0, getContext: () => context };
    const source = { width: 3840, height: 2400 };
    drawUpscalePreview(canvas, source);
    expect([canvas.width, canvas.height]).toEqual([768, 480]);
    expect(context.drawImage).toHaveBeenCalledExactlyOnceWith(source, 0, 0, 768, 480);
    drawUpscalePreview(canvas, null);
    expect([canvas.width, canvas.height]).toEqual([1, 1]);
    expect(context.drawImage).toHaveBeenCalledOnce();
  });
});
