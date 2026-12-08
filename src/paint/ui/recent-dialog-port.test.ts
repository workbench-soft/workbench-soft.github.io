import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi } from 'vitest';
import { attachRecentDialog } from '../engine/recent-dialog.js';
import type { RecentRowsPort } from './recent-projects-types';

describe('Paint recent modal bridge', () => {
  it('can register without native markup and replay an early open command', async () => {
    const trigger = { onclick: () => {}, setAttribute: vi.fn(), removeAttribute: vi.fn() } as unknown as HTMLElement;
    const target = new EventTarget();
    const onShow = vi.fn();
    vi.stubGlobal('window', new EventTarget());
    try {
      const popup = attachRecentDialog({ dialog: null, trigger, close: null, canDismiss: () => true, onShow });
      popup.toggle();
      expect(popup.isOpen()).toBe(false);
      popup.publish(target, {} as RecentRowsPort, vi.fn());
      const receive = vi.fn();
      awaitPaintPort(target, 'recent-dialog', receive);
      const show = vi.fn();
      expect(receive.mock.calls[0][0].register(show)).toBe(true);
      await Promise.resolve();
      expect(show).toHaveBeenCalledExactlyOnceWith(true);
      expect(onShow).toHaveBeenCalledOnce();
      expect(popup.isOpen()).toBe(true);
      popup.dismiss();
      expect(show.mock.calls).toEqual([[true], [false]]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('preserves the pending guard and allows a completed open to dismiss', () => {
    const native = Object.assign(new EventTarget(), { open: false, showModal: vi.fn(), close: vi.fn() });
    const trigger = {
      onclick: () => {},
      setAttribute: vi.fn(),
      removeAttribute: vi.fn(),
      focus: vi.fn(),
    };
    const close = { onclick: () => {} };
    const target = new EventTarget();
    let pending = false;
    const onShow = vi.fn();
    const originalWindow = globalThis.window;
    vi.stubGlobal('window', new EventTarget());
    try {
      const unsubscribe = vi.fn();
      const subscribe = vi.fn(() => unsubscribe);
      const popup = attachRecentDialog({
        dialog: native as unknown as HTMLDialogElement,
        trigger: trigger as unknown as HTMLElement,
        close: close as unknown as HTMLElement,
        canDismiss: () => !pending,
        onShow,
        subscribe,
      });
      const rows = { getState: vi.fn() };
      const claim = vi.fn();
      popup.publish(target, rows as unknown as RecentRowsPort, claim);
      const receive = vi.fn();
      awaitPaintPort(target, 'recent-dialog', receive);
      const port = receive.mock.calls[0][0];
      expect(port.rows).toBe(rows);
      expect(claim).not.toHaveBeenCalled();
      const listener = vi.fn();
      expect(port.subscribe(listener)).toBe(unsubscribe);
      expect(subscribe).toHaveBeenCalledExactlyOnceWith(listener);
      const show = vi.fn();
      expect(port.register(show)).toBe(true);
      expect(port.register(show)).toBe(false);
      expect(claim).toHaveBeenCalledOnce();
      expect(close.onclick).toBeNull();
      const openChanged = vi.fn();
      const stopOpen = popup.subscribeOpen(openChanged);
      expect(port.getTrigger()).toBe(trigger);
      popup.toggle();
      expect(popup.isOpen()).toBe(true);
      expect(openChanged).toHaveBeenCalledOnce();
      expect(onShow).toHaveBeenCalledOnce();
      pending = true;
      port.requestClose();
      expect(popup.isOpen()).toBe(true);
      const cancel = new Event('cancel', { cancelable: true });
      native.dispatchEvent(cancel);
      expect(cancel.defaultPrevented).toBe(false);
      native.dispatchEvent(new Event('close'));
      expect(trigger.focus).not.toHaveBeenCalled();
      expect(popup.isOpen()).toBe(true);
      popup.dismiss();
      expect(popup.isOpen()).toBe(false);
      expect(show.mock.calls).toEqual([[true], [false]]);
      expect(openChanged).toHaveBeenCalledTimes(2);
      stopOpen();
      expect(native.showModal).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
      expect(globalThis.window).toBe(originalWindow);
    }
  });
});
