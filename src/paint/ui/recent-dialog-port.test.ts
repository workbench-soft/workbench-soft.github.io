import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi } from 'vitest';
import { attachRecentDialog } from '../engine/recent-dialog.js';
import type { RecentRowsPort } from './recent-projects-types';

function elements() {
  let trigger!: HTMLElement;
  const view = new EventTarget();
  const owner = Object.assign(new EventTarget(), { defaultView: view, getElementById: () => trigger }) as unknown as Document;
  trigger = Object.assign(new EventTarget(), {
    ownerDocument: owner,
    onclick: null,
    setAttribute: vi.fn(),
    removeAttribute: vi.fn(),
    hasAttribute: () => false,
    focus: vi.fn(),
  }) as unknown as HTMLElement;
  return { owner, view, trigger };
}

describe('Paint recent modal bridge', () => {
  it('replays an early open command after native markup is absent', async () => {
    const { trigger } = elements();
    const target = new EventTarget();
    const onShow = vi.fn();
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
  });

  it('keeps dismissal guarded and removes resize handling on React handoff', () => {
    const { owner, view, trigger } = elements();
    const native = Object.assign(new EventTarget(), { ownerDocument: owner, open: false, showModal: vi.fn(), close: vi.fn() });
    const close = { onclick: () => {} };
    const target = new EventTarget();
    let pending = false;
    const onShow = vi.fn();
    const add = vi.spyOn(view, 'addEventListener');
    const remove = vi.spyOn(view, 'removeEventListener');
    const unsubscribe = vi.fn();
    const subscribe = vi.fn(() => unsubscribe);
    const popup = attachRecentDialog({
      dialog: native as unknown as HTMLDialogElement,
      trigger,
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
    const listener = vi.fn();
    expect(port.subscribe(listener)).toBe(unsubscribe);
    expect(subscribe).toHaveBeenCalledExactlyOnceWith(listener);
    const show = vi.fn();
    expect(port.register(show)).toBe(true);
    expect(port.register(show)).toBe(false);
    expect(claim).toHaveBeenCalledOnce();
    expect(close.onclick).toBeNull();
    expect(add).toHaveBeenCalledWith('resize', expect.any(Function));
    expect(remove).toHaveBeenCalledWith('resize', expect.any(Function));
    const openChanged = vi.fn();
    const stopOpen = popup.subscribeOpen(openChanged);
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
    popup.dismiss();
    expect(popup.isOpen()).toBe(false);
    expect(openChanged).toHaveBeenCalledTimes(2);
    stopOpen();
    expect(native.showModal).not.toHaveBeenCalled();
    expect(show.mock.calls).toEqual([[true], [false]]);
  });
});
