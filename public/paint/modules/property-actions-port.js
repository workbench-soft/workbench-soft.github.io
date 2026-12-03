import { initialPropertyButtons } from './property-button-schema.js';

export const propertyActionIds = Object.keys(initialPropertyButtons());

export function applyPropertyButton(button, patch) {
  if ('disabled' in patch) button.disabled = patch.disabled;
  if ('title' in patch) button.title = patch.title;
  if ('hidden' in patch) button.hidden = patch.hidden;
  if ('label' in patch) button.textContent = patch.label;
  if ('pressed' in patch) button.setAttribute('aria-pressed', String(patch.pressed));
}

export function createPropertyActions(target) {
  const state = initialPropertyButtons();
  const listeners = new Set();

  function update(id, patch) {
    const current = state[id];
    if (!current || Object.keys(patch).every((key) => patch[key] === current[key])) return;
    state[id] = { ...current, ...patch };
    const button = target.getElementById(id);
    if (button && !button.hasAttribute('data-paint-react')) applyPropertyButton(button, patch);
    for (const listener of listeners) listener(id, state[id]);
  }

  function publish(commands) {
    for (const id of propertyActionIds) {
      const button = target.getElementById(id);
      applyPropertyButton(button, state[id]);
      button.onclick = () => commands[id]();
    }
    const port = {
      commands,
      getState: () => ({ ...state }),
      subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    };
    target.addEventListener('paint:request-property-actions', (event) => event.detail?.(port));
    target.dispatchEvent(new Event('paint:property-actions-ready'));
  }

  return { update, publish };
}
