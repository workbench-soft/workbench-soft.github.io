import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { LayerActionButtons } from './LayerActionButtons';
import { LayerProperties } from './LayerProperties';
import type { LayerControlsPort } from './layer-controls-types';

function mount(port: LayerControlsPort) {
  const blend = document.getElementById('layerBlend');
  const blendLabel = blend?.closest('label');
  const opacityLabel = document.getElementById('layerOpacity')?.closest('label');
  const actions = document.getElementById('layerAdd')?.closest('.layer-actions');
  if (!blendLabel || !opacityLabel || !actions || blend?.hasAttribute('data-paint-react')) return;
  const focused = document.activeElement?.id;
  const store = createStore(() => port.getState());
  const unsubscribe = port.subscribe((state) => store.setState(state));
  const root = createRoot(actions);
  blendLabel.replaceChildren();
  opacityLabel.replaceChildren();
  flushSync(() =>
    root.render(
      <>
        <LayerActionButtons port={port} store={store} />
        <LayerProperties port={port} store={store} blendLabel={blendLabel} opacityLabel={opacityLabel} />
      </>,
    ),
  );
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  function dispose(event: PageTransitionEvent) {
    if (event.persisted) return;
    window.removeEventListener('pagehide', dispose);
    unsubscribe();
    root.unmount();
  }
  window.addEventListener('pagehide', dispose);
}

export function installLayerControls() {
  const request = () => document.dispatchEvent(new CustomEvent('paint:request-layer-controls', { detail: mount }));
  document.addEventListener('paint:layer-controls-ready', request, { once: true });
  request();
}
