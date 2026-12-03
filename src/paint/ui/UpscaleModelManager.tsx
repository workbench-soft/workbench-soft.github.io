import { useSyncExternalStore } from 'react';
import type { UpscaleModelView } from './upscale-dialog-types';

export function UpscaleModelManager({ view }: { view: UpscaleModelView }) {
  const state = useSyncExternalStore(view.subscribe, view.getSnapshot);
  return (
    <details id="upscaleModelManager">
      <summary>Manage downloaded AI models</summary>
      <p className="guide" id="modelStorageInfo" role="status">
        {state.info}
      </p>
      <div id="modelCacheList">
        {state.rows.map((row) => (
          <div key={row.id} className="layer-actions">
            <span>{row.label}</span>
            <button type="button" disabled={state.busy} onClick={() => view.activate(row)}>
              {row.downloaded ? 'Delete' : 'Download'}
            </button>
          </div>
        ))}
      </div>
      <div className="dialog-actions">
        <button id="modelDownloadAll" type="button" disabled={state.busy}>
          Download all
        </button>
        <button id="modelPersist" type="button" disabled={state.persistDisabled}>
          Keep on device
        </button>
        <button id="runtimeDelete" type="button" disabled={state.runtimeDisabled}>
          Delete runtime
        </button>
        <button id="modelDownloadCancel" type="button" hidden>
          Cancel download
        </button>
      </div>
      <progress id="modelDownloadProgress" max={1} aria-label="Model download progress" hidden />
      <p className="guide" id="modelDownloadStatus" role="status" aria-live="polite" />
    </details>
  );
}
