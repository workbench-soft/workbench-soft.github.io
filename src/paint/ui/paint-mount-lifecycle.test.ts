import { describe, expect, it, vi } from 'vitest';
import { connectPaintPort, onPaintPageExit } from './paint-mount-lifecycle';

function hide(persisted: boolean) {
  return Object.assign(new Event('pagehide'), { persisted });
}

function publish(target: EventTarget, port: object) {
  target.addEventListener('paint:request-test', (event) => (event as CustomEvent).detail(port));
  target.dispatchEvent(new Event('paint:test-ready'));
}

describe('Paint UI mount lifecycle', () => {
  it.each([true, false])('mounts exactly once for early or late registration (%s)', (early) => {
    const target = new EventTarget();
    const lifetime = new EventTarget();
    const port = {};
    const cleanup = vi.fn();
    const mount = vi.fn(() => cleanup);
    if (early) publish(target, port);
    const stop = connectPaintPort(target, lifetime, 'test', mount);
    if (!early) publish(target, port);
    target.dispatchEvent(new Event('paint:test-ready'));
    expect(mount).toHaveBeenCalledExactlyOnceWith(port);
    lifetime.dispatchEvent(hide(true));
    expect(cleanup).not.toHaveBeenCalled();
    lifetime.dispatchEvent(hide(false));
    stop();
    expect(cleanup).toHaveBeenCalledOnce();
  });

  it('removes a pending registration when navigating away', () => {
    const target = new EventTarget();
    const lifetime = new EventTarget();
    const mount = vi.fn();
    connectPaintPort(target, lifetime, 'test', mount);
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
