import { memo, useSyncExternalStore } from 'react';
import type { UpscaleActions, UpscaleModelRow, UpscaleModelView } from './upscale-dialog-types';
import { Button } from '@workbench-soft/web-ui/button';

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
    <div id="modelCacheList" aria-busy={busy}>
      {rows.map((row) => (
        <div key={row.id} className="layer-actions">
          <span>{row.label}</span>
          <Button
            variant="secondary"
            type="button"
            aria-label={(row.downloaded ? 'Delete ' : 'Download ') + row.label}
            disabled={busy}
            onClick={() => activate(row)}
          >
            {row.downloaded ? 'Delete' : 'Download'}
          </Button>
        </div>
      ))}
    </div>
  );
});

export function UpscaleModelManager({ view, actions }: { view: UpscaleModelView; actions: UpscaleActions }) {
  const state = useSyncExternalStore(view.subscribe, view.getSnapshot, view.getSnapshot);
  return (
    <details id="upscaleModelManager">
      <summary>Manage downloaded AI models</summary>
      <p className="guide" id="modelStorageInfo" role="status">
        {state.info}
      </p>
      <ModelRows rows={state.rows} busy={state.busy} activate={view.activate} />
      <div className="dialog-actions">
        <Button
          variant="secondary"
          id="modelDownloadAll"
          type="button"
          disabled={state.busy}
          onClick={actions.downloadAll}
        >
          Download all
        </Button>
        <Button
          variant="secondary"
          id="modelPersist"
          type="button"
          disabled={state.persistDisabled || state.busy}
          onClick={actions.persist}
        >
          Keep on device
        </Button>
        <Button
          variant="secondary"
          id="runtimeDelete"
          type="button"
          disabled={state.runtimeDisabled || state.busy}
          onClick={actions.deleteRuntime}
        >
          Delete runtime
        </Button>
        <Button
          variant="secondary"
          id="modelDownloadCancel"
          type="button"
          hidden={!state.downloading}
          onClick={actions.cancelDownload}
        >
          Cancel download
        </Button>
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
