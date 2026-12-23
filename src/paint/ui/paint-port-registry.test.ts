import { describe, expect, it, vi } from 'vitest';
import { awaitPaintPort, getPaintPort, registerPaintPort, requestPaintView } from '../engine/paint-port-registry.js';
import { registerPaintPort as registerRuntimePort } from '../../../public/paint/modules/paint-port-registry.js';
import { connectPaintPort } from './paint-mount-lifecycle';

describe('Paint direct port registry', () => {
  it('shares registrations and requests across canonical and standalone runtime copies', () => {
    const target = new EventTarget();
    const other = new EventTarget();
    const receive = vi.fn();
    const handler = vi.fn();
    const port = { ready: true };
    awaitPaintPort(target, 'shared', receive);
    const unregister = registerRuntimePort(target, 'shared', port);
    expect(receive).toHaveBeenCalledExactlyOnceWith(port);
    expect(getPaintPort<typeof port>(target, 'shared')).toBe(port);
    expect(getPaintPort(other, 'shared')).toBeUndefined();
    registerRuntimePort(target, 'form', handler);
    expect(requestPaintView(target, 'form', port)).toBe(true);
    expect(handler).toHaveBeenCalledExactlyOnceWith(port);
    expect(requestPaintView(target, 'shared', port)).toBe(false);
    unregister();
    expect(getPaintPort(target, 'shared')).toBeUndefined();
  });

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
    registerPaintPort<string>(target, 'file-port', port);
    expect(mount).toHaveBeenCalledExactlyOnceWith(port);
    expect(dispatch).not.toHaveBeenCalled();
    lifetime.dispatchEvent(new Event('pagehide'));
    expect(cleanup).toHaveBeenCalledOnce();
  });
});
