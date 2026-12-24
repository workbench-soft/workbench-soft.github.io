import { registerPaintPort } from './paint-port-registry.js';
import { initialPropertyButtons } from './property-button-schema.js';
import type {
  PropertyActionId,
  PropertyActionsPort,
  PropertyActionsState,
  PropertyButtonState,
} from '../ui/property-actions-types';

type NativeButton = Pick<
  HTMLButtonElement,
  'disabled' | 'title' | 'hidden' | 'textContent' | 'setAttribute' | 'onclick'
>;
type NativeTarget = EventTarget & { getElementById(id: string): HTMLElement | NativeButton | null };
type ButtonKey = keyof PropertyButtonState;
type Listener = Parameters<PropertyActionsPort['subscribe']>[0];

export const propertyActionIds = Object.keys(initialPropertyButtons()) as PropertyActionId[];

export function applyPropertyButton(button: NativeButton, patch: Partial<PropertyButtonState>) {
  if ('disabled' in patch) button.disabled = patch.disabled!;
  if ('title' in patch) button.title = patch.title!;
  if ('hidden' in patch) button.hidden = patch.hidden!;
  if ('label' in patch) button.textContent = patch.label!;
  if ('pressed' in patch) button.setAttribute('aria-pressed', String(patch.pressed));
}

export function createPropertyActions(target: NativeTarget) {
  const state: PropertyActionsState = initialPropertyButtons();
  const listeners = new Set<Listener>();
  const nativeStops: (() => void)[] = [];
  let reactOwned = false;

  function update(id: PropertyActionId, patch: Partial<PropertyButtonState>) {
    const current = state[id];
    if (!current || Object.keys(patch).every((key) => patch[key as ButtonKey] === current[key as ButtonKey])) return;
    state[id] = { ...current, ...patch };
    const button = reactOwned ? null : (target.getElementById(id) as NativeButton | null);
    if (button) applyPropertyButton(button, patch);
    for (const listener of listeners) listener(id, state[id]);
  }

  function publish(commands: PropertyActionsPort['commands']) {
    for (const id of propertyActionIds) {
      const button = target.getElementById(id) as NativeButton;
      applyPropertyButton(button, state[id]);
      const run = () => commands[id]();
      button.onclick = run;
      nativeStops.push(() => {
        if (button.onclick === run) button.onclick = null;
      });
    }
    const port = {
      commands,
      claimReact() {
        reactOwned = true;
        for (const stop of nativeStops.splice(0)) stop();
      },
      getState: () => ({ ...state }),
      subscribe(listener: Listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    };
    registerPaintPort(target, 'property-actions', port);
  }

  return { update, publish };
}
