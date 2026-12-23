import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi } from 'vitest';
import { connectPaintPort, onPaintPageExit } from './paint-mount-lifecycle';

function hide(persisted: boolean) {
  return Object.assign(new Event('pagehide'), { persisted });
}

const name = 'file-port';

function publish(target: EventTarget, port: object) {
  registerPaintPort<string>(target, name, port);
}

describe('Paint UI mount lifecycle', () => {
  it.each([true, false])('mounts exactly once for early or late registration (%s)', (early) => {
    const target = new EventTarget();
    const lifetime = new EventTarget();
    const port = {};
    const cleanup = vi.fn();
    const mount = vi.fn(() => cleanup);
    if (early) publish(target, port);
    const stop = connectPaintPort(target, lifetime, name, mount);
    if (!early) publish(target, port);
    publish(target, port);
    expect(mount).toHaveBeenCalledExactlyOnceWith(port);
    lifetime.dispatchEvent(hide(true));
    expect(cleanup).not.toHaveBeenCalled();
    lifetime.dispatchEvent(hide(false));
    stop();
    expect(cleanup).toHaveBeenCalledOnce();
  });

  it('uses one page listener and disposes independent roots once', () => {
    const lifetime = new EventTarget();
    const add = vi.spyOn(lifetime, 'addEventListener');
    const remove = vi.spyOn(lifetime, 'removeEventListener');
    const first = vi.fn();
    const second = vi.fn();
    const third = vi.fn();
    const stop = onPaintPageExit(lifetime, first);
    onPaintPageExit(lifetime, second);
    onPaintPageExit(lifetime, third);
    expect(add).toHaveBeenCalledOnce();
    stop();
    expect(first).toHaveBeenCalledOnce();
    expect(remove).not.toHaveBeenCalled();
    lifetime.dispatchEvent(hide(true));
    expect(second).not.toHaveBeenCalled();
    expect(third).not.toHaveBeenCalled();
    lifetime.dispatchEvent(hide(false));
    expect(second).toHaveBeenCalledOnce();
    expect(third).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
    stop();
    expect(first).toHaveBeenCalledOnce();
  });

  it('removes a pending registration when navigating away', () => {
    const target = new EventTarget();
    const lifetime = new EventTarget();
    const mount = vi.fn();
    connectPaintPort(target, lifetime, name, mount);
    lifetime.dispatchEvent(hide(false));
    publish(target, {});
    expect(mount).not.toHaveBeenCalled();
  });

  it('cleans up standalone roots once and preserves bfcache state', () => {
    const lifetime = new EventTarget();
    const dispose = vi.fn();
    const stop = onPaintPageExit(lifetime, dispose);
    lifetime.dispatchEvent(hide(true));
    expect(dispose).not.toHaveBeenCalled();
    stop();
    lifetime.dispatchEvent(hide(false));
    expect(dispose).toHaveBeenCalledOnce();
  });
});
