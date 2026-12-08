// Generated from src/paint/engine/recovery-view.ts. Do not edit directly.
export function createRecoveryView(checkbox, button, onEnabled, onReset) {
  let state = { enabled: true, canReset: false };
  const listeners = new Set();
  const nativeEvents = new AbortController();
  let reactOwned = false;
  function update(patch) {
    if (Object.keys(patch).every((key) => Object.is(state[key], patch[key]))) return;
    state = { ...state, ...patch };
    if (!reactOwned && checkbox && button) {
      checkbox.checked = state.enabled;
      button.disabled = !state.canReset;
    }
    for (const listener of listeners) listener();
  }
  function setEnabled(value) {
    if (typeof value !== 'boolean' || value === state.enabled) return;
    onEnabled(value);
  }
  function reset() {
    if (state.canReset) onReset();
  }
  checkbox?.addEventListener('change', () => setEnabled(checkbox.checked), { signal: nativeEvents.signal });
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
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
