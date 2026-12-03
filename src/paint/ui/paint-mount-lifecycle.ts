import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';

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
  let attached = false;
  let disposed = false;
  let cleanup: Dispose | void;
  let disconnect: Dispose | undefined;
  const stop = onPaintPageExit(lifetime, () => {
    disposed = true;
    disconnect?.();
    cleanup?.();
  });
  function receive(port: T) {
    if (attached || disposed) return;
    attached = true;
    cleanup = mount(port);
    if (disposed) cleanup?.();
  }
  disconnect = awaitPaintPort<T>(target, name, receive);
  if (disposed) disconnect();
  return stop;
}
