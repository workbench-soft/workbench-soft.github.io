import { registerPaintPort } from './paint-port-registry.js';
import { colorSetting, initialToolState, normalizeRange, rangeSettings, toggleSettings } from './tool-settings.js';

export function bindToolSettings(target, refreshSize, storage) {
  const inputs = [...rangeSettings, colorSetting, ...toggleSettings];
  const state = initialToolState();
  try {
    const setting = rangeSettings.find((item) => item.id === 'brushFeather');
    state.brushFeather = String(normalizeRange(setting, storage().getItem('paint-brush-feather')));
  } catch {
    // Private browsing can disable storage.
  }
  const listeners = new Set();
  const nativeStops = [];
  let reactOwned = false;

  function apply(id, inputValue) {
    if (!Object.hasOwn(state, id)) return;
    const setting = rangeSettings.find((item) => item.id === id);
    const toggle = toggleSettings.some((item) => item.id === id);
    if (toggle ? typeof inputValue !== 'boolean' : typeof inputValue !== 'string') return;
    if (id === colorSetting.id && !/^#[0-9a-f]{6}$/i.test(inputValue)) return;
    const next = setting ? String(normalizeRange(setting, inputValue)) : inputValue;
    const input = reactOwned ? null : target.getElementById(id);
    if (input && !input.hasAttribute('data-paint-react')) {
      if (toggle) input.checked = next;
      else input.value = next;
      if (setting) target.getElementById(id + 'Value').textContent = next + setting.suffix;
    }
    if (state[id] === next) return;
    state[id] = next;
    if (id === 'size') refreshSize();
    if (id === 'brushFeather') {
      try {
        storage().setItem('paint-brush-feather', next);
      } catch {
        // Storage is optional.
      }
    }
    for (const listener of listeners) listener(id, next);
  }

  for (const { id } of inputs) {
    const setting = rangeSettings.find((item) => item.id === id);
    const input = target.getElementById(id);
    const toggle = typeof state[id] === 'boolean';
    if (toggle) input.checked = state[id];
    else input.value = state[id];
    if (setting) target.getElementById(id + 'Value').textContent = state[id] + setting.suffix;
    const onInput = () => apply(id, toggle ? input.checked : input.value);
    input.addEventListener('input', onInput);
    nativeStops.push(() => input.removeEventListener('input', onInput));
  }

  const port = {
    claimReact() {
      reactOwned = true;
      for (const stop of nativeStops.splice(0)) stop();
    },
    getState: () => ({ ...state }),
    getValue: (id) => state[id],
    apply,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  registerPaintPort(target, 'tool-settings', port);
  return port;
}
