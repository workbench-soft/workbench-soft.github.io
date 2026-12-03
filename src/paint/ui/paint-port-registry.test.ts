import { describe, expect, it, vi } from 'vitest';
import { awaitPaintPort, registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { connectPaintPort } from './paint-mount-lifecycle';

describe('Paint direct port registry', () => {
  it('supports early and late consumers, independently scoped by target', () => {
    const target = new EventTarget();
    const other = new EventTarget();
    const early = vi.fn();
    const late = vi.fn();
    const unrelated = vi.fn();
    const port = { value: 1 };
    awaitPaintPort(target, 'test', early);
    awaitPaintPort(other, 'test', unrelated);
    registerPaintPort(target, 'test', port);
    awaitPaintPort(target, 'test', late);
    expect(early).toHaveBeenCalledExactlyOnceWith(port);
    expect(late).toHaveBeenCalledExactlyOnceWith(port);
    expect(unrelated).not.toHaveBeenCalled();
  });

  it('cancels pending consumers and protects replacement ports from stale disposal', () => {
    const target = new EventTarget();
    const canceled = vi.fn();
    awaitPaintPort(target, 'test', canceled)();
    const unregister = registerPaintPort(target, 'test', { value: 1 });
    const replacement = { value: 2 };
    registerPaintPort(target, 'test', replacement);
    unregister();
    const receive = vi.fn();
    awaitPaintPort(target, 'test', receive);
    expect(canceled).not.toHaveBeenCalled();
    expect(receive).toHaveBeenCalledExactlyOnceWith(replacement);
  });

  it('mounts a migrated port without DOM events and cleans up on page exit', () => {
    const target = new EventTarget();
    const lifetime = new EventTarget();
    const dispatch = vi.spyOn(target, 'dispatchEvent');
    const cleanup = vi.fn();
    const mount = vi.fn(() => cleanup);
    connectPaintPort(target, lifetime, 'file-port', mount);
    const port = {};
    registerPaintPort(target, 'file-port', port);
    expect(mount).toHaveBeenCalledExactlyOnceWith(port);
    expect(dispatch).not.toHaveBeenCalled();
    lifetime.dispatchEvent(new Event('pagehide'));
    expect(cleanup).toHaveBeenCalledOnce();
  });
});
