type RecoveryState = { enabled: boolean; canReset: boolean };
type RecoveryPatch = Partial<RecoveryState>;
type RecoveryKey = keyof RecoveryState;
type NativeCheckbox = Pick<HTMLInputElement, 'checked' | 'addEventListener'>;
type NativeButton = Pick<HTMLButtonElement, 'disabled' | 'addEventListener'>;

export function createRecoveryView(
  checkbox: NativeCheckbox | null,
  button: NativeButton | null,
  onEnabled: (value: boolean) => void,
  onReset: () => void,
) {
  let state: RecoveryState = { enabled: true, canReset: false };
  const listeners = new Set<() => void>();
  const nativeEvents = new AbortController();
  let reactOwned = false;
  function update(patch: RecoveryPatch) {
    if (Object.keys(patch).every((key) => Object.is(state[key as RecoveryKey], patch[key as RecoveryKey]))) return;
    state = { ...state, ...patch };
    if (!reactOwned && checkbox && button) {
      checkbox.checked = state.enabled;
      button.disabled = !state.canReset;
    }
    for (const listener of listeners) listener();
  }
  function setEnabled(value: boolean) {
    if (typeof value !== 'boolean' || value === state.enabled) return;
    onEnabled(value);
  }
  function reset() {
    if (state.canReset) onReset();
  }
  checkbox?.addEventListener('change', () => setEnabled(checkbox!.checked), { signal: nativeEvents.signal });
  button?.addEventListener('click', reset, { signal: nativeEvents.signal });
  return {
    claimReact() {
      if (reactOwned) return;
      reactOwned = true;
      nativeEvents.abort();
      checkbox = null;
      button = null;
    },
    getSnapshot: () => state,
    update,
    setEnabled,
    reset,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
