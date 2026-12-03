import { connectPaintPort } from './paint-mount-lifecycle';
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

  return () => {
    unsubscribe();
    root.unmount();
  };
}

export function installViewportControls() {
  connectPaintPort(document, window, 'viewport-port', mount);
}
