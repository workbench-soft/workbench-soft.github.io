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
];

export function bindAdvancedSettings(target) {
  /** @type {Record<string, string | boolean>} */
  const state = {};
  const listeners = new Set();
  const effects = new Map();
  const read = (id) => {
    const input = target.getElementById(id);
    return input.type === 'checkbox' ? input.checked : input.value;
  };
  function apply(id) {
    const next = read(id);
    if (next === state[id]) return;
    state[id] = next;
    effects.get(id)?.();
    for (const listener of listeners) listener(id, next);
  }

  for (const id of advancedSettingIds) {
    const input = target.getElementById(id);
    state[id] = read(id);
    // Keep the same effects in the native fallback and the React controls.
    if (input.onchange) {
      const change = input.onchange;
      effects.set(id, () => change.call(target.getElementById(id)));
      input.onchange = null;
    }
    input.addEventListener(input.tagName === 'SELECT' ? 'change' : 'input', () => apply(id));
  }

  const port = {
    getState: () => ({ ...state }),
    apply,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  target.addEventListener('paint:request-advanced-settings', (event) => event.detail?.(port));
  target.dispatchEvent(new Event('paint:advanced-settings-ready'));
  return port;
}
