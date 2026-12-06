import { connectPaintPort, onPaintPageExit } from './paint-mount-lifecycle';

type Dispose = () => void;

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
