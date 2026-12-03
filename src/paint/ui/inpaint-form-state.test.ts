import { describe, expect, it, vi } from 'vitest';
import { createInpaintFormState } from '../../../public/paint/modules/inpaint-form-state.js';

describe('Inpaint form state', () => {
  it('shares stable snapshots, blocks invalid modes and preserves input while busy', () => {
    const native = vi.fn();
    const form = createInpaintFormState(native);
    const initial = form.getSnapshot();
    form.setField('mode', 'gemini');
    expect(form.getSnapshot()).toBe(initial);
    form.setField('mode', 'texture');
    expect(native).toHaveBeenCalledTimes(2);
    const listener = vi.fn();
    const unsubscribe = form.subscribe(listener);
    form.setField('blend', 'strong');
    form.setField('prompt', 'A red rose');
    form.update({ geminiAvailable: true, geminiVisible: true });
    form.setField('mode', 'gemini');
    expect(form.getSnapshot()).toMatchObject({ mode: 'gemini', blend: 'strong', prompt: 'A red rose' });
    form.update({ busy: true, status: 'Generating' });
    const busy = form.getSnapshot();
    form.setField('mode', 'local');
    form.setField('prompt', 'Other');
    expect(form.getSnapshot()).toBe(busy);
    expect(busy.generateDisabled).toBe(true);
    expect(listener).toHaveBeenCalledTimes(5);
    unsubscribe();
    form.update({ busy: false });
    expect(native).toHaveBeenCalledTimes(3);
    expect(form.getSnapshot().generateDisabled).toBe(false);
  });

  it('rejects unknown blend and mode values and bounds prompt length', () => {
    const form = createInpaintFormState(vi.fn());
    form.setField('mode', 'constructor');
    form.setField('blend', 'invalid');
    form.setField('prompt', 'a'.repeat(2100));
    expect(form.getSnapshot()).toMatchObject({ mode: 'local', blend: 'auto' });
    expect(form.getSnapshot().prompt).toHaveLength(2000);
  });
});
