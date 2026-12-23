import { connectPaintPort, onPaintPageExit } from './paint-mount-lifecycle';
import type { PaintPortName, PaintPorts } from '../engine/paint-port-types';

type Dispose = () => void;
type Names = Record<string, PaintPortName>;
type PortsOf<Group extends Names> = { [Key in keyof Group]: PaintPorts[Group[Key]] };

/** Attach a root once all of its typed engine ports are available, in any order. */
export function connectPaintPorts<const Group extends Names>(
  target: EventTarget,
  lifetime: EventTarget,
  names: Group,
  mount: (ports: PortsOf<Group>) => Dispose | void,
): Dispose {
  const keys = Object.keys(names) as (keyof Group)[];
  const ports: Partial<PortsOf<Group>> = {};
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
    cleanup = mount(ports as PortsOf<Group>);
    if (disposed) cleanup?.();
  }
  function connect<K extends keyof Group>(key: K) {
    const disconnect = connectPaintPort(target, lifetime, names[key], (port) => {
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
