import { connectPaintPort } from './paint-mount-lifecycle';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { LayerList } from './LayerList';
import type { LayerPort } from './layer-types';

function mount(port: LayerPort): (() => void) | undefined {
  const container = document.getElementById('layerList');
  if (!container || container.hasAttribute('data-paint-react')) return;
  // Do not replace the working fallback until the editor has a real document.
  if (!port.getState().rows.length) {
    let dispose: (() => void) | undefined;
    const stop = port.subscribe((state) => {
      if (!state.rows.length) return;
      stop();
      dispose = mount(port);
    });
    return () => {
      stop();
      dispose?.();
    };
  }
  const store = createStore(() => port.getState());
  const root = createRoot(container);
  container.setAttribute('data-paint-react', '');
  flushSync(() => root.render(<LayerList port={port} store={store} />));
  const unsubscribe = port.subscribe((state) => {
    const focused = document.activeElement;
    const restore = container.contains(focused);
    flushSync(() => store.setState(state));
    if (restore && document.activeElement !== focused) {
      const next = container.contains(focused)
        ? focused
        : container.querySelector('[data-active="true"] .layer-select');
      if (next instanceof HTMLElement) next.focus({ preventScroll: true });
    }
  });
  return () => {
    unsubscribe();
    root.unmount();
  };
}

export function installLayerList() {
  connectPaintPort(document, window, 'layer-port', mount);
}
