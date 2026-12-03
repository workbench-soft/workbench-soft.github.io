import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { describeAdvancedField } from './advanced-fields';
import { connectPaintPort, onPaintPageExit } from './paint-mount-lifecycle';
import { PropertyPanel, type PropertyPanelPorts } from './PropertyPanel';
import { SidebarLayers } from './SidebarLayers';
import { bindSidebarLayers } from './sidebar-layer-store';
import type { LayerPort } from './layer-types';
import type { LayerControlsPort } from './layer-controls-types';
import type { EditorStatusPort } from './editor-status-types';

type Ports = PropertyPanelPorts & { list: LayerPort; controls: LayerControlsPort; status: EditorStatusPort };

function mount(ports: Ports) {
  const host = document.querySelector<HTMLElement>('aside[data-paint-shell="properties"]');
  if (!host || host.hasAttribute('data-paint-react')) return;
  const fields = Object.fromEntries(
    Object.keys(ports.advanced.getState()).map((id) => {
      const input = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
      return [id, describeAdvancedField(input)];
    }),
  );
  const focused = host.contains(document.activeElement) ? document.activeElement?.id : null;
  const shortcutsOpen = host.querySelector('details')?.open ?? false;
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
  const root = createRoot(host);
  host.setAttribute('data-paint-react', '');
  flushSync(() =>
    root.render(
      <>
        <SidebarLayers
          list={ports.list}
          controls={ports.controls}
          actions={ports.actions}
          rows={layers.rows}
          properties={layers.properties}
          buttons={stores.actions}
          status={ports.status}
        />
        <PropertyPanel ports={ports} stores={stores} fields={fields} />
      </>,
    ),
  );
  const details = host.querySelector('details');
  if (details) details.open = shortcutsOpen;
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  host.scrollTop = scrollTop;
  return () => {
    for (const stop of stops) stop();
    layers.dispose();
    root.unmount();
  };
}

export function installSidebar() {
  const ports: Partial<Ports> = {};
  let dispose: (() => void) | undefined;
  function connect<K extends keyof Ports>(key: K, name: string) {
    connectPaintPort<Ports[K]>(document, window, name, (port) => {
      ports[key] = port;
      if (
        ports.tool &&
        ports.advanced &&
        ports.actions &&
        ports.presentation &&
        ports.list &&
        ports.controls &&
        ports.status &&
        !dispose
      ) {
        dispose = mount(ports as Ports);
      }
    });
  }
  connect('tool', 'tool-settings');
  connect('advanced', 'advanced-settings');
  connect('actions', 'property-actions');
  connect('presentation', 'property-presentation');
  connect('list', 'layer-port');
  connect('controls', 'layer-controls');
  connect('status', 'editor-status');
  onPaintPageExit(window, () => dispose?.());
}
