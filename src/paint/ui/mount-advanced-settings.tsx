import { flushSync, createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { AdvancedSetting } from './AdvancedSetting';
import { describeAdvancedField } from './advanced-fields';
import type { AdvancedSettingsPort } from './advanced-settings-types';

function mount(port: AdvancedSettingsPort) {
  const state = port.getState();
  const elements = Object.keys(state).map((id) => document.getElementById(id));
  const inputs = elements.filter(
    (el): el is HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement =>
      el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement,
  );
  if (inputs.length !== elements.length || inputs.some((el) => el.hasAttribute('data-paint-react'))) return;
  const focused = document.activeElement?.id;
  const store = createStore(() => state);
  const unsubscribe = port.subscribe((id, value) => store.setState({ [id]: value }));
  const root = createRoot(document.createElement('div'));
  const fields = inputs.map((input) => {
    const field = describeAdvancedField(input);
    const slot = document.createElement('span');
    slot.className = 'paint-field-slot';
    input.replaceWith(slot);
    return { field, slot };
  });
  flushSync(() =>
    root.render(
      fields.map(({ field, slot }) =>
        createPortal(<AdvancedSetting field={field} port={port} store={store} />, slot, field.id),
      ),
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

export function installAdvancedSettings() {
  const request = () => document.dispatchEvent(new CustomEvent('paint:request-advanced-settings', { detail: mount }));
  document.addEventListener('paint:advanced-settings-ready', request, { once: true });
  request();
}
