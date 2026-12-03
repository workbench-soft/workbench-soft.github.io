export function createRecoveryView(checkbox, button, onEnabled, onReset) {
  let state = { enabled: true, canReset: false };
  const listeners = new Set();
  function update(patch) {
    if (Object.keys(patch).every((key) => Object.is(state[key], patch[key]))) return;
    state = { ...state, ...patch };
    if (listeners.size) {
      for (const listener of listeners) listener();
    } else {
      checkbox.checked = state.enabled;
      button.disabled = !state.canReset;
    }
  }
  function setEnabled(value) {
    if (typeof value !== 'boolean' || value === state.enabled) return;
    onEnabled(value);
  }
  function reset() {
    if (state.canReset) onReset();
  }
  checkbox.addEventListener('change', () => setEnabled(checkbox.checked));
  button.addEventListener('click', reset);
  return {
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
