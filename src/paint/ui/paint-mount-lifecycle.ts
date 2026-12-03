import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';

const directPorts = new Set(['file-port', 'viewport-port', 'editor-status']);

type Dispose = () => void;

// A persisted page remains live in the back/forward cache.
export function onPaintPageExit(lifetime: EventTarget, dispose: Dispose): Dispose {
  let active = true;
  function stop() {
    if (!active) return;
    active = false;
    lifetime.removeEventListener('pagehide', onHide);
    dispose();
  }
  function onHide(event: Event) {
    if (!(event as PageTransitionEvent).persisted) stop();
  }
  lifetime.addEventListener('pagehide', onHide);
  return stop;
}

// Supports either startup order without mounting a second root on a repeated ready signal.
export function connectPaintPort<T>(
  target: EventTarget,
  lifetime: EventTarget,
  name: string,
  mount: (port: T) => Dispose | void,
): Dispose {
  const ready = 'paint:' + name + '-ready';
  let attached = false;
  let disposed = false;
  let cleanup: Dispose | void;
  let disconnect: Dispose | undefined;
  const stop = onPaintPageExit(lifetime, () => {
    disposed = true;
    disconnect?.();
    target.removeEventListener(ready, request);
    cleanup?.();
  });
  function receive(port: T) {
    if (attached || disposed) return;
    attached = true;
    target.removeEventListener(ready, request);
    cleanup = mount(port);
    if (disposed) cleanup?.();
  }
  function request() {
    if (!attached && !disposed) {
      target.dispatchEvent(new CustomEvent('paint:request-' + name, { detail: receive }));
    }
  }
  if (directPorts.has(name)) {
    disconnect = awaitPaintPort<T>(target, name, receive);
    if (disposed) disconnect();
  } else {
    target.addEventListener(ready, request);
    request();
  }
  return stop;
}

/** Attach a root once all of its typed engine ports are available, in any order. */
export function connectPaintPorts<Ports extends object>(
  target: EventTarget,
  lifetime: EventTarget,
  names: { [K in keyof Ports]: string },
  mount: (ports: Ports) => Dispose | void,
): Dispose {
  const keys = Object.keys(names) as (keyof Ports)[];
  const ports: Partial<Ports> = {};
  const remaining = new Set(keys);
  const stops: Dispose[] = [];
  let disposed = false;
  let mounted = false;
  let cleanup: Dispose | void;
  const stop = onPaintPageExit(lifetime, () => {
    disposed = true;
    for (const disconnect of stops) disconnect();
    cleanup?.();
  });
  function ready() {
    if (disposed || mounted || remaining.size) return;
    mounted = true;
    cleanup = mount(ports as Ports);
    if (disposed) cleanup?.();
  }
  function connect<K extends keyof Ports>(key: K) {
    const disconnect = connectPaintPort<Ports[K]>(target, lifetime, names[key], (port) => {
      ports[key] = port;
      remaining.delete(key);
      ready();
    });
    if (disposed) disconnect();
    else stops.push(disconnect);
  }
  for (const key of keys) {
    if (disposed) break;
    connect(key);
  }
  ready();
  return stop;
}
