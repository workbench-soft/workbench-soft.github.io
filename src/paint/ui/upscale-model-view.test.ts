import { describe, expect, it, vi } from 'vitest';
import { createUpscaleModelView, modelDownloadFeedback } from '../../../public/paint/modules/upscale-model-view.js';

describe('Upscale model view', () => {
  it('keeps stable snapshots and publishes only to the active UI', () => {
    const native = vi.fn();
    const view = createUpscaleModelView(native);
    const initial = view.getSnapshot();
    expect(view.getSnapshot()).toBe(initial);
    view.update({ info: 'Native storage' });
    expect(native).toHaveBeenCalledOnce();
    const listener = vi.fn();
    const unsubscribe = view.subscribe(listener);
    const rows = [{ id: 'photo', label: 'Photo saved', downloaded: true }];
    view.update({ rows, busy: true });
    expect(listener).toHaveBeenCalledOnce();
    expect(native).toHaveBeenCalledOnce();
    expect(view.getSnapshot()).toMatchObject({ rows, busy: true, info: 'Native storage' });
    expect(view.getSnapshot()).toBe(view.getSnapshot());
    unsubscribe();
    view.update({ busy: false });
    expect(listener).toHaveBeenCalledOnce();
    expect(native).toHaveBeenCalledTimes(2);
  });

  it('keeps row identity and deduplicates progress updates', () => {
    const view = createUpscaleModelView(vi.fn());
    const listener = vi.fn();
    view.subscribe(listener);
    const rows = view.getSnapshot().rows;
    const feedback = modelDownloadFeedback('Model', 1000000, 2000000);
    expect(feedback).toEqual({ downloadStatus: 'Model · 1.0 MB / 2.0 MB', downloadProgress: 0.5 });
    view.update({ downloading: true, ...feedback });
    const snapshot = view.getSnapshot();
    view.update(feedback);
    expect(view.getSnapshot()).toBe(snapshot);
    expect(snapshot.rows).toBe(rows);
    expect(listener).toHaveBeenCalledOnce();
    expect(modelDownloadFeedback('Runtime', 1000000, 0).downloadProgress).toBeNull();
    expect(modelDownloadFeedback('Model', 3000000, 2000000).downloadProgress).toBe(1);
    view.update({ downloading: false, downloadProgress: null, downloadStatus: 'Cancelled' });
    expect(view.getSnapshot()).toMatchObject({ downloading: false, downloadProgress: null });
  });
});
