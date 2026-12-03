import { createPortal, flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { PropertyAction } from './PropertyAction';
import type { PropertyActionsPort } from './property-actions-types';

function mount(port: PropertyActionsPort) {
  const state = port.getState();
  const buttons = Object.keys(state).map((id) => document.getElementById(id));
  if (buttons.some((button) => !button || button.hasAttribute('data-paint-react'))) return;
  const focused = document.activeElement?.id;
  const store = createStore(() => state);
  const slots = buttons.map((button) => {
    const slot = document.createElement('span');
    slot.style.display = 'contents';
    const id = button!.id;
    button!.replaceWith(slot);
    return { id, slot };
  });
  const root = createRoot(document.createElement('div'));
  const unsubscribe = port.subscribe((id, value) => store.setState({ [id]: value }));
  flushSync(() =>
    root.render(
      slots.map(({ id, slot }) => createPortal(<PropertyAction id={id} port={port} store={store} />, slot, id)),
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

export function installPropertyActions() {
  const request = () => document.dispatchEvent(new CustomEvent('paint:request-property-actions', { detail: mount }));
  document.addEventListener('paint:property-actions-ready', request, { once: true });
  request();
}
