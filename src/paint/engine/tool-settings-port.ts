import { registerPaintPort } from './paint-port-registry.js';
import { colorSetting, initialToolState, normalizeRange, rangeSettings, toggleSettings } from './tool-settings.js';

import type { SettingValue } from '../ui/tool-settings-types';

type NativeElement = Pick<HTMLElement, 'textContent' | 'hasAttribute' | 'addEventListener' | 'removeEventListener'>;
type NativeInput = NativeElement & Pick<HTMLInputElement, 'value' | 'checked'>;
type NativeTarget = EventTarget & { getElementById(id: string): NativeElement | null };
type SettingListener = (id: string, value: SettingValue) => void;

export function bindToolSettings(
  target: NativeTarget,
  refreshSize: () => void,
  storage: () => Pick<Storage, 'getItem' | 'setItem'>,
) {
  const inputs = [...rangeSettings, colorSetting, ...toggleSettings];
  const state = initialToolState();
  // Private browsing can disable storage.
  try {
    const setting = rangeSettings.find((item) => item.id === 'brushFeather');
    state.brushFeather = String(normalizeRange(setting!, storage().getItem('paint-brush-feather')));
  } catch {}
  const listeners = new Set<SettingListener>();
  const nativeStops: (() => void)[] = [];
  let reactOwned = false;

  function apply(id: string, inputValue: SettingValue) {
    if (!Object.hasOwn(state, id)) return;
    const setting = rangeSettings.find((item) => item.id === id);
    const toggle = toggleSettings.some((item) => item.id === id);
    if (toggle ? typeof inputValue !== 'boolean' : typeof inputValue !== 'string') return;
    if (id === colorSetting.id && !/^#[0-9a-f]{6}$/i.test(inputValue as string)) return;
    const next = setting ? String(normalizeRange(setting, inputValue)) : inputValue;
    const input = reactOwned ? null : (target.getElementById(id) as NativeInput | null);
    if (input && !input.hasAttribute('data-paint-react')) {
      if (toggle) input.checked = next as boolean;
      else input.value = next as string;
      if (setting) target.getElementById(id + 'Value')!.textContent = next + setting.suffix;
    }
    if (state[id] === next) return;
    state[id] = next;
    if (id === 'size') refreshSize();
    if (id === 'brushFeather') {
      // Storage is optional.
      try {
        storage().setItem('paint-brush-feather', next as string);
      } catch {}
    }
    for (const listener of listeners) listener(id, next);
  }

  for (const { id } of inputs) {
    const setting = rangeSettings.find((item) => item.id === id);
    const input = target.getElementById(id) as NativeInput;
    const toggle = typeof state[id] === 'boolean';
    if (toggle) input.checked = state[id] as boolean;
    else input.value = state[id] as string;
    if (setting) target.getElementById(id + 'Value')!.textContent = state[id] + setting.suffix;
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
    getValue: (id: string) => state[id],
    apply,
    subscribe(listener: SettingListener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  registerPaintPort(target, 'tool-settings', port);
  return port;
}
