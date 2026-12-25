import { connectPaintPort } from './paint-mount-lifecycle';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { ToolPalette } from './ToolPalette';
import { paletteCopy } from './palette-copy';
import { paintLanguage } from './paint-language';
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
  container.lang = paintLanguage();
  container.ariaLabel = paletteCopy().palette;
  flushSync(() => root.render(<ToolPalette port={port} store={store} />));
  port.claimReact?.();
  const next = tool
    ? container.querySelector<HTMLElement>(`[data-tool="${tool}"]`)
    : id
      ? document.getElementById(id)
      : null;
  next?.focus({ preventScroll: true });
  container.scrollTop = scrollTop;
  return () => {
    unsubscribe();
    root.unmount();
  };
}

export function installToolPalette() {
  connectPaintPort(document, window, 'tool-palette', mount);
}
