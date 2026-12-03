import { memo, useSyncExternalStore } from 'react';
import type { UpscaleModelRow, UpscaleModelView } from './upscale-dialog-types';

const ModelRows = memo(function ModelRows({
  rows,
  busy,
  activate,
}: {
  rows: UpscaleModelRow[];
  busy: boolean;
  activate: UpscaleModelView['activate'];
}) {
  return (
    <div id="modelCacheList">
      {rows.map((row) => (
        <div key={row.id} className="layer-actions">
          <span>{row.label}</span>
          <button type="button" disabled={busy} onClick={() => activate(row)}>
            {row.downloaded ? 'Delete' : 'Download'}
          </button>
        </div>
      ))}
    </div>
  );
});

export function UpscaleModelManager({ view }: { view: UpscaleModelView }) {
  const state = useSyncExternalStore(view.subscribe, view.getSnapshot);
  return (
    <details id="upscaleModelManager">
      <summary>Manage downloaded AI models</summary>
      <p className="guide" id="modelStorageInfo" role="status">
        {state.info}
      </p>
      <ModelRows rows={state.rows} busy={state.busy} activate={view.activate} />
      <div className="dialog-actions">
        <button id="modelDownloadAll" type="button" disabled={state.busy}>
          Download all
        </button>
        <button id="modelPersist" type="button" disabled={state.persistDisabled || state.busy}>
          Keep on device
        </button>
        <button id="runtimeDelete" type="button" disabled={state.runtimeDisabled || state.busy}>
          Delete runtime
        </button>
        <button id="modelDownloadCancel" type="button" hidden={!state.downloading}>
          Cancel download
        </button>
      </div>
      <progress
        id="modelDownloadProgress"
        max={1}
        value={state.downloadProgress ?? undefined}
        aria-label="Model download progress"
        hidden={!state.downloading}
      />
      <p className="guide" id="modelDownloadStatus" role="status" aria-live="polite">
        {state.downloadStatus}
      </p>
    </details>
  );
}
