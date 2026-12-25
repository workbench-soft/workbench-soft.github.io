import { describe, expect, it, vi } from 'vitest';
import { createUpscaleSettings } from '../engine/upscale-settings.js';

describe('Upscale settings', () => {
  it('validates options, blocks edits while busy, and derives start availability', () => {
    const native = vi.fn();
    const settings = createUpscaleSettings(native);
    const initial = settings.getSnapshot();
    // The fast model comes first, see "Which models Paint offers" in docs/paint-upscale-real.md.
    expect(initial.model).toBe('general');
    expect(settings.setField('model', 'seedvr2')).toBe(false);
    expect(settings.setField('factor', '9')).toBe(false);
    expect(settings.getSnapshot()).toBe(initial);
    expect(settings.setField('factor', '2')).toBe(true);
    expect(native).toHaveBeenCalledOnce();
    const listener = vi.fn();
    const stop = settings.subscribe(listener);
    settings.update({ seedVisible: true, seedAvailable: true });
    expect(settings.setField('model', 'seedvr2')).toBe(true);
    expect(settings.setField('half', false)).toBe(true);
    settings.update({ busy: true, running: true });
    expect(settings.getSnapshot().startDisabled).toBe(true);
    expect(settings.setField('resolution', '1280')).toBe(false);
    settings.update({ busy: false, running: false, seedAvailable: false });
    expect(settings.getSnapshot().startDisabled).toBe(true);
    settings.setField('model', 'photo');
    expect(settings.getSnapshot().startDisabled).toBe(false);
    settings.update({ valid: false });
    expect(settings.getSnapshot().startDisabled).toBe(true);
    expect(listener).toHaveBeenCalledTimes(7);
    stop();
    settings.update({ valid: true });
    expect(native).toHaveBeenCalledTimes(2);
  });
});
