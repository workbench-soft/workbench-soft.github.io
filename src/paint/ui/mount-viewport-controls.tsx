import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { ViewportControls } from './ViewportControls';
import type { ViewportPort } from './viewport-types';

function mount(port: ViewportPort) {
  const container = document.querySelector('.zoom-controls');
  if (!container || container.querySelector('[data-paint-react]')) return;
  const focused = container.contains(document.activeElement) ? document.activeElement?.id : null;
  const store = createStore(() => port.getState());
  const unsubscribe = port.subscribe((state) => store.setState(state));
  const root = createRoot(container);
  flushSync(() => root.render(<ViewportControls port={port} store={store} />));
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });

  function dispose(event: PageTransitionEvent) {
    if (event.persisted) return;
    window.removeEventListener('pagehide', dispose);
    unsubscribe();
    root.unmount();
  }
  window.addEventListener('pagehide', dispose);
}

export function installViewportControls() {
  const request = () => document.dispatchEvent(new CustomEvent('paint:request-viewport-port', { detail: mount }));
  document.addEventListener('paint:viewport-port-ready', request, { once: true });
  request();
}
