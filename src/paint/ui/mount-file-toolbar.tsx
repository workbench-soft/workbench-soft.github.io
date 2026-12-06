import { connectPaintPort } from './paint-mount-lifecycle';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { FileToolbar } from './FileToolbar';
import type { FileCommandPort } from './file-toolbar-types';

function mount(port: FileCommandPort) {
  const header = document.querySelector<HTMLElement>('header[data-paint-shell="header"]');
  if (!header || header.hasAttribute('data-paint-react')) return;
  const focused = header.contains(document.activeElement) ? document.activeElement?.id : null;
  const brandFocused = header.querySelector('.brand') === document.activeElement;
  const store = createStore(() => port.getHistory());
  const unsubscribe = port.subscribe((history) => store.setState(history));
  const root = createRoot(header);
  header.setAttribute('data-paint-react', '');
  flushSync(() => root.render(<FileToolbar port={port} store={store} target={document} />));
  port.claimReact?.();
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  else if (brandFocused) header.querySelector<HTMLElement>('.brand')?.focus({ preventScroll: true });
  return () => {
    unsubscribe();
    root.unmount();
  };
}

export function installFileToolbar() {
  connectPaintPort(document, window, 'file-port', mount);
}
