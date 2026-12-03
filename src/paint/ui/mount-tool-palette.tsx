import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { ToolPalette } from './ToolPalette';
import type { ToolPalettePort } from './tool-palette-types';

function mount(port: ToolPalettePort) {
  const container = document.querySelector<HTMLElement>('.tools');
  if (!container || container.hasAttribute('data-paint-react')) return;
  const focused = container.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
  const tool = focused?.dataset.tool;
  const id = focused?.id;
  const scrollTop = container.scrollTop;
  const store = createStore(() => port.getState());
  const root = createRoot(container);
  const unsubscribe = port.subscribe((state) => store.setState(state));
  container.setAttribute('data-paint-react', '');
  flushSync(() => root.render(<ToolPalette port={port} store={store} />));
  const next = tool
    ? container.querySelector<HTMLElement>(`[data-tool="${tool}"]`)
    : id
      ? document.getElementById(id)
      : null;
  next?.focus({ preventScroll: true });
  container.scrollTop = scrollTop;
  function dispose(event: PageTransitionEvent) {
    if (event.persisted) return;
    window.removeEventListener('pagehide', dispose);
    unsubscribe();
    root.unmount();
  }
  window.addEventListener('pagehide', dispose);
}

export function installToolPalette() {
  const request = () => document.dispatchEvent(new CustomEvent('paint:request-tool-palette', { detail: mount }));
  document.addEventListener('paint:tool-palette-ready', request, { once: true });
  request();
}
