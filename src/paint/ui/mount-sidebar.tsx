import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { connectPaintPorts } from './paint-grouped-port-lifecycle';
import { PropertyPanel, type PropertyPanelPorts } from './PropertyPanel';
import { ColorCorrectionEntry } from './ColorCorrectionEntry';
import { TiltShiftEntry } from './TiltShiftEntry';
import { LiquifyEntry } from './LiquifyEntry';
import { SidebarLayers } from './SidebarLayers';
import { bindSidebarLayers } from './sidebar-layer-store';
import type { LayerPort } from './layer-types';
import type { LayerControlsPort } from './layer-controls-types';
import type { EditorStatusPort } from './editor-status-types';
import { uiLanguage, uiText } from './ui-text';

type Ports = PropertyPanelPorts & { list: LayerPort; controls: LayerControlsPort; status: EditorStatusPort };

function mount(ports: Ports) {
  const host = document.querySelector<HTMLElement>('aside[data-paint-shell="properties"]');
  if (!host || host.hasAttribute('data-paint-react')) return;
  const focused = host.contains(document.activeElement) ? document.activeElement?.id : null;
  const modifierHost = document.getElementById('modifierHints');
  modifierHost?.replaceChildren();
  const scrollTop = host.scrollTop;
  const stores = {
    tool: createStore(() => ports.tool.getState()),
    advanced: createStore(() => ports.advanced.getState()),
    actions: createStore(() => ports.actions.getState()),
  };
  const layers = bindSidebarLayers(ports.list, ports.controls);
  const stops = [
    ports.tool.subscribe((id, value) => stores.tool.setState({ [id]: value })),
    ports.advanced.subscribe((id, value) => stores.advanced.setState({ [id]: value })),
    ports.actions.subscribe((id, value) => stores.actions.setState({ [id]: value })),
  ];
  // From here the ports stop writing to native controls, which the root replaces.
  ports.tool.claimReact?.();
  ports.advanced.claimReact?.();
  ports.actions.claimReact?.();
  const root = createRoot(host);
  host.setAttribute('data-paint-react', '');
  host.lang = uiLanguage();
  host.ariaLabel = uiText().panel.toolOptions;
  flushSync(() =>
    root.render(
      <>
        <ColorCorrectionEntry />
        <TiltShiftEntry />
        <LiquifyEntry />
        <PropertyPanel ports={ports} stores={stores} modifierHost={modifierHost} />
        <SidebarLayers
          list={ports.list}
          controls={ports.controls}
          actions={ports.actions}
          rows={layers.rows}
          properties={layers.properties}
          buttons={stores.actions}
          status={ports.status}
        />
      </>,
    ),
  );
  ports.list.claimReact?.();
  ports.controls.claimReact?.();
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  host.scrollTop = scrollTop;
  return () => {
    for (const stop of stops) stop();
    layers.dispose();
    root.unmount();
  };
}

export function installSidebar() {
  return connectPaintPorts(
    document,
    window,
    {
      tool: 'tool-settings',
      advanced: 'advanced-settings',
      actions: 'property-actions',
      presentation: 'property-presentation',
      list: 'layer-port',
      controls: 'layer-controls',
      status: 'editor-status',
    },
    mount,
  );
}
