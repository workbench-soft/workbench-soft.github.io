import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { describeAdvancedField } from './advanced-fields';
import { connectPaintPort, onPaintPageExit } from './paint-mount-lifecycle';
import { PropertyPanel, type PropertyPanelPorts } from './PropertyPanel';

function mount(ports: PropertyPanelPorts) {
  const host = document.querySelector<HTMLElement>('[data-paint-property-panel]');
  if (!host || host.hasAttribute('data-paint-react')) return;
  const fields = Object.fromEntries(
    Object.keys(ports.advanced.getState()).map((id) => {
      const input = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
      return [id, describeAdvancedField(input)];
    }),
  );
  const focused = host.contains(document.activeElement) ? document.activeElement?.id : null;
  const shortcutsOpen = host.querySelector('details')?.open ?? false;
  const stores = {
    tool: createStore(() => ports.tool.getState()),
    advanced: createStore(() => ports.advanced.getState()),
    actions: createStore(() => ports.actions.getState()),
  };
  const stops = [
    ports.tool.subscribe((id, value) => stores.tool.setState({ [id]: value })),
    ports.advanced.subscribe((id, value) => stores.advanced.setState({ [id]: value })),
    ports.actions.subscribe((id, value) => stores.actions.setState({ [id]: value })),
  ];
  const root = createRoot(host);
  host.setAttribute('data-paint-react', '');
  flushSync(() => root.render(<PropertyPanel ports={ports} stores={stores} fields={fields} />));
  const details = host.querySelector('details');
  if (details) details.open = shortcutsOpen;
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  return () => {
    for (const stop of stops) stop();
    root.unmount();
  };
}

export function installPropertyPanel() {
  const ports: Partial<PropertyPanelPorts> = {};
  let dispose: (() => void) | undefined;
  function connect<K extends keyof PropertyPanelPorts>(key: K, name: string) {
    connectPaintPort<PropertyPanelPorts[K]>(document, window, name, (port) => {
      ports[key] = port;
      if (ports.tool && ports.advanced && ports.actions && ports.presentation && !dispose) {
        dispose = mount(ports as PropertyPanelPorts);
      }
    });
  }
  connect('tool', 'tool-settings');
  connect('advanced', 'advanced-settings');
  connect('actions', 'property-actions');
  connect('presentation', 'property-presentation');
  onPaintPageExit(window, () => dispose?.());
}
