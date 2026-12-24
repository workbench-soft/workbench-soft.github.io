import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import type { PaintPortName, PaintPorts } from '../engine/paint-port-types';

type Dispose = () => void;

type PageScope = {
  stops: Set<Dispose>;
  exiting: boolean;
  detach: Dispose;
};
const pageScopes = new WeakMap<EventTarget, PageScope>();

function getPageScope(lifetime: EventTarget): PageScope {
  const existing = pageScopes.get(lifetime);
  if (existing) return existing;
  const scope: PageScope = {
    stops: new Set(),
    exiting: false,
    detach() {
      lifetime.removeEventListener('pagehide', onHide);
      if (pageScopes.get(lifetime) === scope) pageScopes.delete(lifetime);
    },
  };
  function onHide(event: Event) {
    if ((event as PageTransitionEvent).persisted || scope.exiting) return;
    scope.exiting = true;
    const errors: unknown[] = [];
    for (const stop of scope.stops) {
      try {
        stop();
      } catch (error) {
        errors.push(error);
      }
    }
    scope.detach();
    if (errors.length) throw new AggregateError(errors, 'Paint UI cleanup failed');
  }
  lifetime.addEventListener('pagehide', onHide);
  pageScopes.set(lifetime, scope);
  return scope;
}

// All roots share one page lifetime; persisted pages remain live in the back/forward cache.
export function onPaintPageExit(lifetime: EventTarget, dispose: Dispose): Dispose {
  const scope = getPageScope(lifetime);
  let active = true;
  function stop() {
    if (!active) return;
    active = false;
    scope.stops.delete(stop);
    try {
      dispose();
    } finally {
      if (!scope.exiting && !scope.stops.size) scope.detach();
    }
  }
  if (scope.exiting) stop();
  else scope.stops.add(stop);
  return stop;
}

// The registry stores any object; this view of it ties each editor port name to its type.
export const awaitEditorPort: <Name extends PaintPortName>(
  target: EventTarget,
  name: Name,
  receive: (port: PaintPorts[Name]) => void,
) => Dispose = awaitPaintPort;

// Supports either startup order without mounting a second root on a repeated ready signal.
export function connectPaintPort<Name extends PaintPortName>(
  target: EventTarget,
  lifetime: EventTarget,
  name: Name,
  mount: (port: PaintPorts[Name]) => Dispose | void,
): Dispose {
  let attached = false;
  let disposed = false;
  let cleanup: Dispose | void;
  let disconnect: Dispose | undefined;
  const stop = onPaintPageExit(lifetime, () => {
    disposed = true;
    disconnect?.();
    cleanup?.();
  });
  function receive(port: PaintPorts[Name]) {
    if (attached || disposed) return;
    attached = true;
    cleanup = mount(port);
    if (disposed) cleanup?.();
  }
  disconnect = awaitEditorPort(target, name, receive);
  if (disposed) disconnect();
  return stop;
}
