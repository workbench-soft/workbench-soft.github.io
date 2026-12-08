// Generated from src/paint/engine/advanced-settings-port.ts. Do not edit directly.
import { registerPaintPort } from './paint-port-registry.js';
import { advancedFields, initialAdvancedState } from './advanced-field-schema.js';
export const advancedSettingIds = advancedFields.map(({ id }) => id);
export function applyAdvancedField(input, patch) {
  if ('value' in patch) {
    if (input.type === 'checkbox') input.checked = Boolean(patch.value);
    else input.value = String(patch.value);
  }
  if ('disabled' in patch) input.disabled = patch.disabled;
  if ('max' in patch && patch.max !== undefined) input.max = patch.max;
}
export function bindAdvancedSettings(target, commands = {}) {
  const state = initialAdvancedState();
  const listeners = new Set();
  const nativeStops = [];
  let reactOwned = false;
  function update(id, patch, fromInput = false) {
    const current = state[id];
    if (!current || Object.keys(patch).every((key) => current[key] === patch[key])) return;
    state[id] = { ...current, ...patch };
    const input = reactOwned || fromInput ? null : target.getElementById(id);
    if (input && !input.hasAttribute('data-paint-react')) applyAdvancedField(input, patch);
    for (const listener of listeners) listener(id, state[id]);
    if (fromInput) commands[id]?.(state[id].value);
  }
  function apply(id, value) {
    if (!Object.hasOwn(state, id) || typeof value !== typeof state[id].value) return;
    update(id, { value }, true);
  }
  for (const { id, kind } of advancedFields) {
    const input = target.getElementById(id);
    applyAdvancedField(input, state[id]);
    const event = kind === 'select' ? 'change' : 'input';
    const onInput = () => apply(id, kind === 'checkbox' ? input.checked : input.value);
    input.addEventListener(event, onInput);
    nativeStops.push(() => input.removeEventListener(event, onInput));
  }
  const port = {
    claimReact() {
      reactOwned = true;
      for (const stop of nativeStops.splice(0)) stop();
    },
    getState: () => ({ ...state }),
    getValue: (id) => state[id]?.value,
    apply,
    update,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  return {
    ...port,
    publish() {
      registerPaintPort(target, 'advanced-settings', port);
    },
  };
}
