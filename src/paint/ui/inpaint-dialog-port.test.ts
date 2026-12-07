import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi } from 'vitest';
import { createInpaintDialogPort } from '../engine/inpaint-dialog-port.js';
import { createInpaintFormState } from '../engine/inpaint-form-state.js';
import type { InpaintDialogPort } from './inpaint-dialog-types';

const targetForDialog = () => Object.assign(new EventTarget(), { getElementById: () => null });
const mockActions = () => ({
  cancel: vi.fn(),
  setMode: vi.fn(),
  setBlend: vi.fn(),
  setPrompt: vi.fn(),
  generate: vi.fn(async () => {}),
});

describe('Paint inpaint dialog bridge', () => {
  it('opens without native markup and replays a pending floating request', async () => {
    const dialog = createInpaintDialogPort(null, null);
    const target = targetForDialog();
    const show = vi.fn();
    dialog.showFloating({ x: 12, y: 34 });
    expect(dialog.open).toBe(true);
    dialog.publish(target, mockActions(), createInpaintFormState(vi.fn()));
    awaitPaintPort<InpaintDialogPort>(target, 'inpaint-dialog', (port) => {
      expect(port.register(show)).toBe(true);
    });
    await Promise.resolve();
    expect(show).toHaveBeenCalledExactlyOnceWith({ mode: 'floating', anchor: { x: 12, y: 34 } });
    dialog.close();
    expect(dialog.open).toBe(false);
    expect(show).toHaveBeenLastCalledWith(null);
  });

  it('does not replay an open cancelled before the registration microtask', async () => {
    const dialog = createInpaintDialogPort(null, null);
    const target = targetForDialog();
    const show = vi.fn();
    dialog.showModal();
    dialog.publish(target, mockActions(), createInpaintFormState(vi.fn()));
    awaitPaintPort<InpaintDialogPort>(target, 'inpaint-dialog', (port) => {
      expect(port.register(show)).toBe(true);
    });
    dialog.close();
    await Promise.resolve();
    expect(show).toHaveBeenCalledExactlyOnceWith(null);
    expect(dialog.open).toBe(false);
  });

  it('keeps modal and floating state mutually exclusive', () => {
    const native = { open: false, showModal: vi.fn(), close: vi.fn() };
    const dialog = createInpaintDialogPort(native as unknown as HTMLDialogElement, null);
    const target = targetForDialog();
    const cancel = vi.fn();
    const actions = { ...mockActions(), cancel };
    const formState = createInpaintFormState(vi.fn());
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
