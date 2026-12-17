// Generated from src/paint/engine/upscale-model-view.ts. Do not edit directly.
export function createUpscaleModelView(renderNative) {
  let state = {
    rows: [],
    info: 'Checking model storage…',
    busy: false,
    persistDisabled: true,
    runtimeDisabled: true,
    downloading: false,
    downloadProgress: null,
    downloadStatus: '',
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
      if (Object.keys(patch).every((key) => Object.is(state[key], patch[key]))) return;
      const previous = state;
      state = { ...state, ...patch };
      if (listeners.size) {
        for (const listener of listeners) listener();
      } else {
        renderNative(state, previous);
      }
    },
  };
}
export function modelDownloadFeedback(label, bytes, total) {
  const size = (value) => (value / 1000000).toFixed(1) + ' MB';
  return {
    downloadStatus: label + ' · ' + size(bytes) + (total ? ' / ' + size(total) : ''),
    downloadProgress: total ? Math.max(0, Math.min(1, bytes / total)) : null,
  };
}
export function renderNativeUpscaleModels($, state, activate, previous) {
  if (!previous || state.rows !== previous.rows || state.busy !== previous.busy) renderRows($, state, activate);
  $('modelStorageInfo').textContent = state.info;
  $('modelPersist').disabled = state.persistDisabled || state.busy;
  $('modelDownloadAll').disabled = state.busy;
  $('runtimeDelete').disabled = state.runtimeDisabled || state.busy;
  $('modelDownloadCancel').hidden = !state.downloading;
  const progress = $('modelDownloadProgress');
  progress.hidden = !state.downloading;
  if (state.downloadProgress === null) progress.removeAttribute('value');
  else progress.value = state.downloadProgress;
  $('modelDownloadStatus').textContent = state.downloadStatus;
}
function renderRows($, state, activate) {
  const list = $('modelCacheList');
  const rows = state.rows.map((model) => {
    const row = list.ownerDocument.createElement('div');
    row.className = 'layer-actions';
    const label = list.ownerDocument.createElement('span');
    label.textContent = model.label;
    const button = list.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = model.downloaded ? 'Delete' : 'Download';
    button.disabled = state.busy;
    button.onclick = () => activate(model);
    row.append(label, button);
    return row;
  });
  list.replaceChildren(...rows);
}
