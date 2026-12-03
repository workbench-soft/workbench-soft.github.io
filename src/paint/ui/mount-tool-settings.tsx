import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { ToolSettings } from './ToolSettings';
import type { ToolSettingsPort } from './tool-settings-types';

function mount(port: ToolSettingsPort) {
  const state = port.getState();
  const slots: Record<string, HTMLElement> = {};
  for (const id of Object.keys(state)) {
    const input = document.getElementById(id);
    const label = input?.closest('label');
    if (!input || !label || input.hasAttribute('data-paint-react')) return;
    slots[id] = label;
  }
  const focused = document.activeElement?.id;
  const store = createStore(() => state);
  const unsubscribe = port.subscribe((id, value) => store.setState({ [id]: value }));
  const root = createRoot(document.createElement('div'));
  for (const slot of Object.values(slots)) slot.replaceChildren();
  flushSync(() => root.render(<ToolSettings port={port} store={store} slots={slots} />));
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  function dispose(event: PageTransitionEvent) {
    if (event.persisted) return;
    window.removeEventListener('pagehide', dispose);
    unsubscribe();
    root.unmount();
  }
  window.addEventListener('pagehide', dispose);
}

export function installToolSettings() {
  const request = () => document.dispatchEvent(new CustomEvent('paint:request-tool-settings', { detail: mount }));
  document.addEventListener('paint:tool-settings-ready', request, { once: true });
  request();
}
