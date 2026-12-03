import { describe, expect, it, vi } from 'vitest';
import { createRecoveryView } from '../../../public/paint/modules/recovery-view.js';

describe('Recent recovery view', () => {
  it('shares native and React commands and only permits available reset', () => {
    const checkbox = Object.assign(new EventTarget(), { checked: true });
    const button = Object.assign(new EventTarget(), { disabled: true });
    const reset = vi.fn();
    const enabled = vi.fn((value: boolean) => view.update({ enabled: value }));
    const view = createRecoveryView(checkbox, button, enabled, reset);
    view.reset();
    expect(reset).not.toHaveBeenCalled();
    checkbox.checked = false;
    checkbox.dispatchEvent(new Event('change'));
    expect(enabled).toHaveBeenCalledExactlyOnceWith(false);
    view.update({ canReset: true });
    expect(button.disabled).toBe(false);
    button.dispatchEvent(new Event('click'));
    expect(reset).toHaveBeenCalledOnce();
    const listener = vi.fn();
    const stop = view.subscribe(listener);
    view.setEnabled(true);
    expect(view.getSnapshot().enabled).toBe(true);
    expect(checkbox.checked).toBe(false);
    view.setEnabled(true);
    expect(listener).toHaveBeenCalledOnce();
    stop();
    view.update({ canReset: false });
    expect(button.disabled).toBe(true);
  });
});
