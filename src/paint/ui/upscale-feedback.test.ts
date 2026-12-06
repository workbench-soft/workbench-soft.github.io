import { describe, expect, it, vi } from 'vitest';
import { createUpscaleFeedback } from '../../../public/paint/modules/upscale-feedback.js';

describe('Upscale feedback', () => {
  it('preserves stable snapshots, normalizes progress and releases subscribers', () => {
    const native = vi.fn();
    const view = createUpscaleFeedback(native);
    view.update({ dimensions: '1920 × 1200' });
    expect(native).toHaveBeenCalledOnce();
    const listener = vi.fn();
    const stop = view.subscribe(listener);
    view.update({ running: true, status: 'Preparing', progress: undefined });
    expect(view.getSnapshot().progress).toBeNull();
    view.update({ progress: 1.5 });
    const snapshot = view.getSnapshot();
    expect(snapshot.progress).toBe(1);
    view.update({ progress: 1 });
    expect(view.getSnapshot()).toBe(snapshot);
    expect(listener).toHaveBeenCalledTimes(2);
    view.update({ progress: Number.NaN });
    expect(view.getSnapshot().progress).toBeNull();
    stop();
    view.update({ running: false, status: 'Ready' });
    expect(native).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenCalledTimes(3);
  });
});
