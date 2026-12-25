import type { UpscaleOption, UpscaleSettingsState } from '../ui/upscale-dialog-types';
import type { EditorElementLookup } from '../editor/dom-elements.js';

type SettingsKey = keyof UpscaleSettingsState;
function derive(state: Omit<UpscaleSettingsState, 'startDisabled'>): UpscaleSettingsState {
  return {
    ...state,
    startDisabled: state.busy || !state.valid || (state.model === 'seedvr2' && !state.seedAvailable),
  };
}

export function createUpscaleSettings(renderNative: (state: UpscaleSettingsState) => void) {
  let state = derive({
    model: 'general',
    factor: '4',
    resolution: '2560',
    maximum: '4096',
    half: true,
    seedVisible: false,
    seedAvailable: false,
    seedReason: '',
    busy: false,
    running: false,
    valid: true,
  });
  const listeners = new Set<() => void>();
  function update(patch: Partial<UpscaleSettingsState>) {
    if (Object.keys(patch).every((key) => Object.is(state[key as SettingsKey], patch[key as SettingsKey])))
      return false;
    state = derive({ ...state, ...patch });
    if (listeners.size) {
      for (const listener of listeners) listener();
    } else renderNative(state);
    return true;
  }
  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update,
    setField(key: UpscaleOption, value: string | boolean) {
      if (state.busy) return false;
      if (
        key === 'model' &&
        (!['photo', 'video', 'general', 'seedvr2'].includes(value as string) ||
          (value === 'seedvr2' && !state.seedAvailable))
      )
        return false;
      if (key === 'factor' && !['2', '4'].includes(value as string)) return false;
      if (key === 'half' && typeof value !== 'boolean') return false;
      if (['resolution', 'maximum'].includes(key) && typeof value !== 'string') return false;
      if (!['model', 'factor', 'resolution', 'maximum', 'half'].includes(key)) return false;
      return update({ [key]: value });
    },
  };
}

export function renderNativeUpscaleSettings($: EditorElementLookup, state: UpscaleSettingsState) {
  $('upscaleModel')!.value = state.model;
  $('upscaleFactor')!.value = state.factor;
  $('seedvr2Resolution')!.value = state.resolution;
  $('seedvr2Maximum')!.value = state.maximum;
  $('seedvr2Half')!.checked = state.half;
  for (const id of ['upscaleModel', 'upscaleFactor', 'seedvr2Resolution', 'seedvr2Maximum', 'seedvr2Half'] as const)
    $(id)!.disabled = state.busy;
  $('seedvr2Option')!.hidden = !state.seedVisible;
  $('seedvr2Option')!.disabled = !state.seedAvailable;
  $('seedvr2Availability')!.hidden = !state.seedVisible || state.seedAvailable;
  $('seedvr2Availability')!.textContent = state.seedReason ? 'Private SeedVR2: ' + state.seedReason : '';
  $('seedvr2Settings')!.hidden = state.model !== 'seedvr2';
  $('upscaleFactorField')!.hidden = state.model === 'seedvr2';
  $('upscaleStart')!.disabled = state.startDisabled;
  $('upscaleClose')!.textContent = state.running ? 'Cancel' : 'Close';
}
