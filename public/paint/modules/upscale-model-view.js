// Stable snapshots for React; the native fallback uses the same state.
export function createUpscaleModelView(renderNative) {
  let state = {
    rows: [],
    info: 'Checking model storage…',
    busy: false,
    persistDisabled: true,
    runtimeDisabled: true,
  };
  const listeners = new Set();
  return {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update(patch) {
      state = { ...state, ...patch };
      if (listeners.size) {
        for (const listener of listeners) listener();
      } else {
        renderNative(state);
      }
    },
  };
}

export function renderNativeUpscaleModels($, state, activate) {
  const list = $('modelCacheList');
  const rows = state.rows.map((model) => {
    const row = document.createElement('div');
    row.className = 'layer-actions';
    const label = document.createElement('span');
    label.textContent = model.label;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = model.downloaded ? 'Delete' : 'Download';
    button.disabled = state.busy;
    button.onclick = () => activate(model);
    row.append(label, button);
    return row;
  });
  list.replaceChildren(...rows);
  $('modelStorageInfo').textContent = state.info;
  $('modelPersist').disabled = state.persistDisabled;
  $('modelDownloadAll').disabled = state.busy;
  $('runtimeDelete').disabled = state.runtimeDisabled;
}
