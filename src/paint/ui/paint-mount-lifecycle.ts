import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';

const directPorts = new Set([
  'file-port',
  'viewport-port',
  'editor-status',
  'tool-palette',
  'layer-controls',
  'layer-port',
  'tool-settings',
  'advanced-settings',
  'property-actions',
  'property-presentation',
]);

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
