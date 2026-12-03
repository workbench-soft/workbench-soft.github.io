import { describe, expect, it, vi } from 'vitest';
import { createUpscaleModelView } from '../../../public/paint/modules/upscale-model-view.js';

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
});
