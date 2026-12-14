import { describe, expect, it, vi } from 'vitest';
import { createInpaintDialogPort } from './inpaint-dialog-port.js';

type PopoverModule = {
  showInpaintPopover: (
    dialog: HTMLDialogElement,
    handle: HTMLElement,
    anchor: { x: number; y: number },
  ) => void;
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((yes) => {
    resolve = yes;
  });
  return { promise, resolve };
}

function nativeDialog() {
  const dialog = {
    open: false,
    show: vi.fn(),
    showModal: vi.fn(),
    close: vi.fn(),
    contains: vi.fn(),
  } as unknown as HTMLDialogElement;
  vi.mocked(dialog.show).mockImplementation(() => {
    dialog.open = true;
  });
  vi.mocked(dialog.showModal).mockImplementation(() => {
    dialog.open = true;
  });
  vi.mocked(dialog.close).mockImplementation(() => {
    dialog.open = false;
  });
  return dialog;
}

describe('lazy floating Inpaint fallback', () => {
  it('keeps modal opening synchronous and loads drag support only for floating mode', async () => {
    const dialog = nativeDialog();
    const title = {} as HTMLElement;
    const pending = deferred<PopoverModule>();
    const load = vi.fn(() => pending.promise);
    const show = vi.fn((target: HTMLDialogElement) => target.show());
    const port = createInpaintDialogPort(dialog, title, load);
    port.showModal();
    expect(dialog.showModal).toHaveBeenCalledOnce();
    expect(load).not.toHaveBeenCalled();
    port.close();
    port.showFloating({ x: 12, y: 34 });
    expect(port.open).toBe(true);
    expect(load).toHaveBeenCalledOnce();
    expect(dialog.show).not.toHaveBeenCalled();
    pending.resolve({ showInpaintPopover: show });
    await pending.promise;
    await vi.waitFor(() => expect(show).toHaveBeenCalledOnce());
    expect(show).toHaveBeenCalledWith(dialog, title, { x: 12, y: 34 });
    expect(port.open).toBe(true);
  });

  it('does not reopen after the user closes while the optional module loads', async () => {
    const dialog = nativeDialog();
    const pending = deferred<PopoverModule>();
    const show = vi.fn();
    const port = createInpaintDialogPort(dialog, {} as HTMLElement, () => pending.promise);
    port.showFloating({ x: 20, y: 30 });
    port.close();
    pending.resolve({ showInpaintPopover: show });
    await pending.promise;
    await Promise.resolve();
    expect(show).not.toHaveBeenCalled();
    expect(port.open).toBe(false);
  });

  it('falls back to the native modal if optional drag support cannot load', async () => {
    const dialog = nativeDialog();
    const load = vi.fn().mockRejectedValue(new Error('module unavailable'));
    const port = createInpaintDialogPort(dialog, {} as HTMLElement, load);
    port.showFloating({ x: 20, y: 30 });
    await vi.waitFor(() => expect(dialog.showModal).toHaveBeenCalledOnce());
    expect(port.open).toBe(true);
  });
});
