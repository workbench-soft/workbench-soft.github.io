import type { PaintViewRequest, RegisteredPaintPort } from './paint-port-types.js';

// Shared across the standalone engine and bundled React code on the editor target.
const key = Symbol.for('workbench-soft.paint.port-registry.v1');
type Receive = (port: unknown) => void;
type Registry = { ports: Map<string, object>; pending: Map<string, Set<Receive>> };

export function getPaintPort<T = unknown>(target: EventTarget, name: string): T | undefined {
  return registry(target).ports.get(name) as T | undefined;
}

function registry(target: EventTarget): Registry {
  let value = Reflect.get(target, key) as Registry | undefined;
  if (!value) {
    value = { ports: new Map(), pending: new Map() };
    Reflect.set(target, key, value);
  }
  return value;
}

export function registerPaintPort<Name extends string>(
  target: EventTarget,
  name: Name,
  port: RegisteredPaintPort<Name>,
) {
  const { ports, pending } = registry(target);
  ports.set(name, port);
  const waiting = pending.get(name);
  pending.delete(name);
  if (waiting) for (const receive of waiting) receive(port);
  return () => {
    if (ports.get(name) === port) ports.delete(name);
  };
}

export function awaitPaintPort<T>(target: EventTarget, name: string, receive: (port: T) => void) {
  const { ports, pending } = registry(target);
  if (ports.has(name)) {
    receive(ports.get(name) as T);
    return () => {};
  }
  let waiting = pending.get(name);
  if (!waiting) {
    waiting = new Set();
    pending.set(name, waiting);
  }
  const callback: Receive = (port) => receive(port as T);
  waiting.add(callback);
  return () => {
    waiting.delete(callback);
    if (!waiting.size && pending.get(name) === waiting) pending.delete(name);
  };
}

export function requestPaintView<Name extends string>(
  target: EventTarget,
  name: Name,
  request: PaintViewRequest<Name>,
) {
  const handler = registry(target).ports.get(name);
  if (typeof handler !== 'function') return false;
  handler(request);
  return true;
}
