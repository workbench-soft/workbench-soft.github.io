// Generated from src/paint/engine/paint-port-registry.ts. Do not edit directly.
const key = Symbol.for('workbench-soft.paint.port-registry.v1');
export function getPaintPort(target, name) {
  return registry(target).ports.get(name);
}
function registry(target) {
  let value = Reflect.get(target, key);
  if (!value) {
    value = { ports: new Map(), pending: new Map() };
    Reflect.set(target, key, value);
  }
  return value;
}
export function registerPaintPort(target, name, port) {
  const { ports, pending } = registry(target);
  ports.set(name, port);
  const waiting = pending.get(name);
  pending.delete(name);
  if (waiting) for (const receive of waiting) receive(port);
  return () => {
    if (ports.get(name) === port) ports.delete(name);
  };
}
export function awaitPaintPort(target, name, receive) {
  const { ports, pending } = registry(target);
  if (ports.has(name)) {
    receive(ports.get(name));
    return () => {};
  }
  let waiting = pending.get(name);
  if (!waiting) {
    waiting = new Set();
    pending.set(name, waiting);
  }
  const callback = (port) => receive(port);
  waiting.add(callback);
  return () => {
    waiting.delete(callback);
    if (!waiting.size && pending.get(name) === waiting) pending.delete(name);
  };
}
export function requestPaintView(target, name, request) {
  const handler = registry(target).ports.get(name);
  if (typeof handler !== 'function') return false;
  handler(request);
  return true;
}
