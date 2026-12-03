import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { FileToolbar } from './FileToolbar';
import { fileActionIds, type FileActionId, type FileCommandPort } from './file-toolbar-types';

function mount(port: FileCommandPort) {
  const buttons = fileActionIds.map((id) => document.getElementById(id));
  if (buttons.some((button) => !button || button.hasAttribute('data-paint-react'))) return;

  const focused = document.activeElement?.id;
  const slots = {} as Record<FileActionId, HTMLElement>;
  for (const id of fileActionIds) {
    const button = document.getElementById(id)!;
    const slot = document.createElement('span');
    slot.style.display = 'contents';
    button.replaceWith(slot);
    slots[id] = slot;
  }

  const store = createStore(() => port.getHistory());
  const unsubscribe = port.subscribe((history) => store.setState(history));
  const root = createRoot(document.createElement('div'));
  flushSync(() => root.render(<FileToolbar port={port} store={store} slots={slots} />));
  if (focused && fileActionIds.some((id) => id === focused)) document.getElementById(focused)?.focus();

  function dispose(event: PageTransitionEvent) {
    if (event.persisted) return;
    window.removeEventListener('pagehide', dispose);
    unsubscribe();
    root.unmount();
  }
  window.addEventListener('pagehide', dispose);
}

export function installFileToolbar() {
  const request = () => document.dispatchEvent(new CustomEvent('paint:request-file-port', { detail: mount }));
  document.addEventListener('paint:file-port-ready', request, { once: true });
  request();
}
