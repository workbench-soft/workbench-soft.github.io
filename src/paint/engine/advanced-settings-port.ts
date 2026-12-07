import { registerPaintPort } from './paint-port-registry.js';
import { advancedFields, initialAdvancedState } from './advanced-field-schema.js';
import type { AdvancedFieldState } from '../ui/advanced-settings-types';
import type { AdvancedSettingKey, AdvancedValues } from '../editor/setting-types';

type NativeField = Pick<
  HTMLInputElement,
  'type' | 'checked' | 'value' | 'disabled' | 'max' | 'hasAttribute' | 'addEventListener' | 'removeEventListener'
>;
type NativeTarget = EventTarget & { getElementById(id: string): HTMLElement | NativeField | null };
type Commands = Partial<{ [K in AdvancedSettingKey]: (value: AdvancedValues[K]) => void }>;
type FieldKey = keyof AdvancedFieldState;
type Listener = (id: string, state: AdvancedFieldState) => void;

export const advancedSettingIds = advancedFields.map(({ id }) => id);

export function applyAdvancedField(input: NativeField, patch: Partial<AdvancedFieldState>) {
  if ('value' in patch) {
    if (input.type === 'checkbox') input.checked = Boolean(patch.value);
    else input.value = String(patch.value);
  }
  if ('disabled' in patch) input.disabled = patch.disabled!;
  if ('max' in patch && patch.max !== undefined) input.max = patch.max;
}

export function bindAdvancedSettings(target: NativeTarget, commands: Commands = {}) {
  const state = initialAdvancedState();
  const listeners = new Set<Listener>();
  const nativeStops: (() => void)[] = [];
  let reactOwned = false;

  function update(id: string, patch: Partial<AdvancedFieldState>, fromInput = false) {
    const current = state[id];
    if (!current || Object.keys(patch).every((key) => current[key as FieldKey] === patch[key as FieldKey])) return;
    state[id] = { ...current, ...patch };
    const input = reactOwned || fromInput ? null : (target.getElementById(id) as NativeField | null);
    if (input && !input.hasAttribute('data-paint-react')) applyAdvancedField(input, patch);
    for (const listener of listeners) listener(id, state[id]);
    if (fromInput) (commands as Partial<Record<string, (value: string | boolean) => void>>)[id]?.(state[id].value);
  }

  function apply(id: string, value: string | boolean) {
    if (!Object.hasOwn(state, id) || typeof value !== typeof state[id].value) return;
    update(id, { value }, true);
  }

  for (const { id, kind } of advancedFields) {
    const input = target.getElementById(id) as NativeField;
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
    getValue: (id: string) => state[id]?.value,
    apply,
    update,
    subscribe(listener: Listener) {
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
