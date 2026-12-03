import { colorSetting, normalizeRange, rangeSettings, toggleSettings } from './tool-settings.js';

export function bindToolSettings(target, refreshSize, storage) {
  const inputs = [...rangeSettings, colorSetting, ...toggleSettings];
  const feather = target.getElementById('brushFeather');
  try {
    const setting = rangeSettings.find((item) => item.id === 'brushFeather');
    feather.value = String(normalizeRange(setting, storage().getItem('paint-brush-feather')));
  } catch {
    // Private browsing can disable storage.
  }
  const read = (id) => {
    const input = target.getElementById(id);
    return input.type === 'checkbox' ? input.checked : input.value;
  };
  const state = Object.fromEntries(inputs.map(({ id }) => [id, read(id)]));
  const listeners = new Set();

  function apply(id, inputValue = read(id)) {
    if (!Object.hasOwn(state, id)) return;
    const setting = rangeSettings.find((item) => item.id === id);
    const toggle = toggleSettings.some((item) => item.id === id);
    if (toggle ? typeof inputValue !== 'boolean' : typeof inputValue !== 'string') return;
    if (id === colorSetting.id && !/^#[0-9a-f]{6}$/i.test(inputValue)) return;
    const next = setting ? String(normalizeRange(setting, inputValue)) : inputValue;
    const input = target.getElementById(id);
    if (!input.hasAttribute('data-paint-react')) {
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
    if (setting) target.getElementById(id + 'Value').textContent = read(id) + setting.suffix;
    target.getElementById(id).addEventListener('input', () => apply(id));
  }

  const port = {
    getState: () => ({ ...state }),
    getValue: (id) => state[id],
    apply,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  target.addEventListener('paint:request-tool-settings', (event) => event.detail?.(port));
  target.dispatchEvent(new Event('paint:tool-settings-ready'));
  return port;
}
