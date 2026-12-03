import { connectPaintPort, onPaintPageExit } from './paint-mount-lifecycle';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { PaintLayersContents } from './PaintLayers';
import { LayerList } from './LayerList';
import { LayerProperties } from './LayerProperties';
import { LayerActionButtons } from './LayerActionButtons';
import { PropertyAction } from './PropertyAction';
import type { LayerPort } from './layer-types';
import type { LayerControlsPort } from './layer-controls-types';
import type { PropertyActionsPort } from './property-actions-types';

function mount(list: LayerPort, controls: LayerControlsPort, actions: PropertyActionsPort) {
  const panel = document.querySelector<HTMLElement>('.layer-panel');
  if (!panel || panel.hasAttribute('data-paint-react')) return;
  const focused = panel.contains(document.activeElement) ? document.activeElement?.id : null;
  const status = document.getElementById('recoveryStatus')?.textContent ?? undefined;
  const rows = createStore(() => list.getState());
  const properties = createStore(() => controls.getState());
  const buttons = createStore(() => actions.getState());
  const root = createRoot(panel);
  panel.setAttribute('data-paint-react', '');
  flushSync(() =>
    root.render(
      <PaintLayersContents
        properties={<LayerProperties port={controls} store={properties} />}
        list={<LayerList port={list} store={rows} />}
        actions={<LayerActionButtons port={controls} store={properties} />}
        projectActions={['layerImport', 'projectSave', 'projectOpen'].map((id) => (
          <PropertyAction key={id} id={id} port={actions} store={buttons} />
        ))}
        status={status}
        openLayerFile={controls.commands.openLayerFile}
        openProjectFile={controls.commands.openProjectFile}
      />,
    ),
  );
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  const stops = [
    controls.subscribe((state) => properties.setState(state)),
    actions.subscribe((id, value) => buttons.setState({ [id]: value })),
    list.subscribe((state) => {
      const container = document.getElementById('layerList')!;
      const focused = document.activeElement;
      const restore = container.contains(focused);
      flushSync(() => rows.setState(state));
      if (restore && document.activeElement !== focused) {
        const next = container.contains(focused)
          ? focused
          : container.querySelector('[data-active="true"] .layer-select');
        if (next instanceof HTMLElement) next.focus({ preventScroll: true });
      }
    }),
  ];
  return () => {
    for (const stop of stops) stop();
    root.unmount();
  };
}

export function installLayerPanel() {
  let list: LayerPort | undefined;
  let controls: LayerControlsPort | undefined;
  let actions: PropertyActionsPort | undefined;
  let dispose: (() => void) | undefined;
  function ready() {
    if (list && controls && actions && !dispose) dispose = mount(list, controls, actions);
  }
  connectPaintPort<LayerPort>(document, window, 'layer-port', (port) => {
    list = port;
    ready();
  });
  connectPaintPort<LayerControlsPort>(document, window, 'layer-controls', (port) => {
    controls = port;
    ready();
  });
  connectPaintPort<PropertyActionsPort>(document, window, 'property-actions', (port) => {
    actions = port;
    ready();
  });
  onPaintPageExit(window, () => dispose?.());
}
