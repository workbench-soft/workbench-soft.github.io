// The static engine and the bundled React code may load separate copies of this
// module. A shared symbol on the editor target gives both the same registry.
const key = Symbol.for('workbench-soft.paint.port-registry.v1');

/** Read an installed capability without retaining a stale registration.
 * @param {EventTarget} target @param {string} name
 */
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

/** @param {EventTarget} target @param {string} name @param {object} port */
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

/**
 * @template T
 * @param {EventTarget} target
 * @param {string} name
 * @param {(port: T) => void} receive
 */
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

/** Invoke an already registered request handler, without waiting for a future UI.
 * @param {EventTarget} target
 * @param {string} name
 * @param {object} request
 */
export function requestPaintView(target, name, request) {
  const handler = registry(target).ports.get(name);
  if (typeof handler !== 'function') return false;
  handler(request);
  return true;
}
