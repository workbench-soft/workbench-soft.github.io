import type { UpscaleModelRow, UpscaleModelState } from '../ui/upscale-dialog-types';
import type { EditorElementLookup } from '../editor/dom-elements.js';

type ModelKey = keyof UpscaleModelState;
type Activate = (row: UpscaleModelRow) => unknown;
// Stable snapshots for React; the native fallback uses the same state.
export function createUpscaleModelView(renderNative: (state: UpscaleModelState, previous: UpscaleModelState) => void) {
  let state: UpscaleModelState = {
    rows: [],
    info: 'Checking model storage…',
    busy: false,
    persistDisabled: true,
    runtimeDisabled: true,
    downloading: false,
    downloadProgress: null,
    downloadStatus: '',
  };
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update(patch: Partial<UpscaleModelState>) {
      if (Object.keys(patch).every((key) => Object.is(state[key as ModelKey], patch[key as ModelKey]))) return;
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

export function modelDownloadFeedback(label: string, bytes: number, total: number) {
  const size = (value: number) => (value / 1000000).toFixed(1) + ' MB';
  return {
    downloadStatus: label + ' · ' + size(bytes) + (total ? ' / ' + size(total) : ''),
    downloadProgress: total ? Math.max(0, Math.min(1, bytes / total)) : null,
  };
}

export function renderNativeUpscaleModels(
  $: EditorElementLookup,
  state: UpscaleModelState,
  activate: Activate,
  previous?: UpscaleModelState,
) {
  if (!previous || state.rows !== previous.rows || state.busy !== previous.busy) renderRows($, state, activate);
  $('modelStorageInfo')!.textContent = state.info;
  $('modelPersist')!.disabled = state.persistDisabled || state.busy;
  $('modelDownloadAll')!.disabled = state.busy;
  $('runtimeDelete')!.disabled = state.runtimeDisabled || state.busy;
  $('modelDownloadCancel')!.hidden = !state.downloading;
  const progress = $('modelDownloadProgress')!;
  progress.hidden = !state.downloading;
  if (state.downloadProgress === null) progress.removeAttribute('value');
  else progress.value = state.downloadProgress;
  $('modelDownloadStatus')!.textContent = state.downloadStatus;
}

function renderRows($: EditorElementLookup, state: UpscaleModelState, activate: Activate) {
  const list = $('modelCacheList')!;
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
