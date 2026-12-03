export const advancedSettingIds = [
  'textContent',
  'textFont',
  'textBold',
  'textItalic',
  'selectionMode',
  'inpaintMaskMode',
  'moveAutoSelect',
  'smartMethod',
  'snapEnabled',
  'rulersEnabled',
  'guidesEnabled',
  'snapMargin',
  'guideAxis',
  'guidePosition',
  'smartX',
  'smartY',
  'liftFill',
  'liftColor',
];

export function applyAdvancedField(input, patch) {
  if ('value' in patch) {
    if (input.type === 'checkbox') input.checked = Boolean(patch.value);
    else input.value = String(patch.value);
  }
  if ('disabled' in patch) input.disabled = patch.disabled;
  if ('max' in patch) input.max = patch.max;
}

export function bindAdvancedSettings(target, commands = {}) {
  /** @type {Record<string, {value: string | boolean, disabled: boolean, max?: string}>} */
  const state = {};
  const listeners = new Set();
  const effects = new Map();
  const read = (id) => {
    const input = target.getElementById(id);
    return input.type === 'checkbox' ? input.checked : input.value;
  };
  function update(id, patch, fromInput = false) {
    const current = state[id];
    if (Object.keys(patch).every((key) => current[key] === patch[key])) return;
    state[id] = { ...current, ...patch };
    const input = target.getElementById(id);
    if (!fromInput && !input.hasAttribute('data-paint-react')) applyAdvancedField(input, patch);
    for (const listener of listeners) listener(id, state[id]);
    if (fromInput) effects.get(id)?.(state[id].value);
  }

  function apply(id, value = read(id)) {
    update(id, { value }, true);
  }

  for (const id of advancedSettingIds) {
    const input = target.getElementById(id);
    state[id] = { value: read(id), disabled: input.disabled, max: input.max || undefined };
    // Keep the same effects in the native fallback and the React controls.
    if (commands[id]) {
      effects.set(id, commands[id]);
      input.onchange = null;
    } else if (input.onchange) {
      const change = input.onchange;
      effects.set(id, () => change.call(target.getElementById(id)));
      input.onchange = null;
    }
    input.addEventListener(input.tagName === 'SELECT' ? 'change' : 'input', () => apply(id));
  }

  const port = {
    getState: () => ({ ...state }),
    getValue: (id) => state[id]?.value,
    apply,
    update,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  target.addEventListener('paint:request-advanced-settings', (event) => event.detail?.(port));
  target.dispatchEvent(new Event('paint:advanced-settings-ready'));
  return port;
}
