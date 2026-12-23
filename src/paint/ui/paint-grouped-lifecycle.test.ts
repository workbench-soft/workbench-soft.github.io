import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi } from 'vitest';
import { connectPaintPorts } from './paint-grouped-port-lifecycle';

function publish(target: EventTarget, name: string, port: object) {
  registerPaintPort(target, name, port);
}

const names = { first: 'file-port', second: 'viewport-port' } as const;

describe('Paint grouped port lifecycle', () => {
  it.each([true, false])('mounts once only after all ports are ready (%s)', (early) => {
    const target = new EventTarget();
    const lifetime = new EventTarget();
    const first = { value: 1 };
    const second = { value: 'two' };
    const cleanup = vi.fn();
    const mount = vi.fn(() => cleanup);
    if (early) publish(target, names.second, second);
    const stop = connectPaintPorts(target, lifetime, names, mount);
    expect(mount).not.toHaveBeenCalled();
    publish(target, names.first, first);
    if (!early) {
      expect(mount).not.toHaveBeenCalled();
      publish(target, names.second, second);
    }
    publish(target, names.first, first);
    expect(mount).toHaveBeenCalledExactlyOnceWith({ first, second });
    lifetime.dispatchEvent(Object.assign(new Event('pagehide'), { persisted: true }));
    expect(cleanup).not.toHaveBeenCalled();
    lifetime.dispatchEvent(new Event('pagehide'));
    stop();
    expect(cleanup).toHaveBeenCalledOnce();
  });

  it('cancels all pending subscriptions if disposed before readiness', () => {
    const target = new EventTarget();
    const mount = vi.fn();
    const stop = connectPaintPorts(target, new EventTarget(), names, mount);
    publish(target, names.first, { value: 1 });
    stop();
    publish(target, names.second, { value: 'two' });
    expect(mount).not.toHaveBeenCalled();
  });

  it('disposes once when page exit occurs during a synchronous mount', () => {
    const target = new EventTarget();
    const lifetime = new EventTarget();
    publish(target, names.first, { value: 1 });
    publish(target, names.second, { value: 'two' });
    const cleanup = vi.fn();
    const stop = connectPaintPorts(target, lifetime, names, () => {
      lifetime.dispatchEvent(new Event('pagehide'));
      return cleanup;
    });
    stop();
    expect(cleanup).toHaveBeenCalledOnce();
  });
});
