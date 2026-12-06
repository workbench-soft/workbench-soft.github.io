import { flushSync } from 'react-dom';
import { createStore } from 'zustand/vanilla';
import type { LayerPort } from './layer-types';
import type { LayerControlsPort } from './layer-controls-types';

export function bindSidebarLayers(list: LayerPort, controls: LayerControlsPort) {
  const rows = createStore(() => list.getState());
  const properties = createStore(() => controls.getState());
  const stopControls = controls.subscribe((state) => properties.setState(state));
  const stopList = list.subscribe((state) => {
    const container = document.getElementById('layerList');
    const focused = document.activeElement;
    const restore = container?.contains(focused);
    flushSync(() => rows.setState(state));
    if (restore && document.activeElement !== focused) {
      const next = container?.contains(focused)
        ? focused
        : container?.querySelector('[data-active="true"] .layer-select');
      if (next instanceof HTMLElement) next.focus({ preventScroll: true });
    }
  });
  return {
    rows,
    properties,
    dispose: () => {
      stopControls();
      stopList();
    },
  };
}
