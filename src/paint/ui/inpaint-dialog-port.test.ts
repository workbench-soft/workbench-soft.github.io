import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi } from 'vitest';
import { createInpaintDialogPort } from '../../../public/paint/modules/inpaint-dialog-port.js';
import type { InpaintDialogPort } from './inpaint-dialog-types';

describe('Paint inpaint dialog bridge', () => {
  it('opens without native markup and replays a pending floating request', async () => {
    const dialog = createInpaintDialogPort(null, null);
    const target = new EventTarget();
    const show = vi.fn();
    dialog.showFloating({ x: 12, y: 34 });
    expect(dialog.open).toBe(true);
    dialog.publish(target, { cancel: vi.fn() }, {});
    awaitPaintPort<InpaintDialogPort>(target, 'inpaint-dialog', (port) => {
      expect(port.register(show)).toBe(true);
    });
    await Promise.resolve();
    expect(show).toHaveBeenCalledExactlyOnceWith({ mode: 'floating', anchor: { x: 12, y: 34 } });
    dialog.close();
    expect(dialog.open).toBe(false);
    expect(show).toHaveBeenLastCalledWith(null);
  });

  it('keeps modal and floating state mutually exclusive', () => {
    const native = { open: false, showModal: vi.fn(), close: vi.fn() };
    const dialog = createInpaintDialogPort(native, {});
    const target = new EventTarget();
    const cancel = vi.fn();
    const actions = { cancel, setMode: vi.fn(), setBlend: vi.fn(), setPrompt: vi.fn(), generate: vi.fn() };
    const formState = { subscribe: vi.fn(), getSnapshot: vi.fn() };
    const release = vi.fn();
    dialog.publish(target, actions, formState, release);
    const receive = vi.fn();
    awaitPaintPort(target, 'inpaint-dialog', receive);
    const port = receive.mock.calls[0][0];
    const show = vi.fn();
    expect(port.actions).toBe(actions);
    expect(port.formState).toBe(formState);
    expect(dialog.isReactOwned()).toBe(false);
    expect(port.register(show)).toBe(true);
    expect(port.register(show)).toBe(false);
    expect(dialog.isReactOwned()).toBe(true);
    expect(release).toHaveBeenCalledOnce();
    dialog.showFloating({ x: 12, y: 34 });
    expect(dialog.open).toBe(true);
    dialog.showModal();
    expect(show).toHaveBeenCalledExactlyOnceWith({ mode: 'floating', anchor: { x: 12, y: 34 } });
    dialog.close();
    dialog.showModal();
    expect(show).toHaveBeenLastCalledWith({ mode: 'modal' });
    port.cancel();
    expect(cancel).toHaveBeenCalledOnce();
    dialog.close();
    expect(dialog.open).toBe(false);
    expect(native.showModal).not.toHaveBeenCalled();
  });
});
