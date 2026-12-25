import { memo, useSyncExternalStore } from 'react';
import type { UpscaleActions, UpscaleModelRow, UpscaleModelView } from './upscale-dialog-types';
import { Button } from '@workbench-soft/web-ui/button';
import { translate } from './translate';
import { fill, uiText } from './ui-text';

const ModelRows = memo(function ModelRows({
  rows,
  busy,
  activate,
}: {
  rows: UpscaleModelRow[];
  busy: boolean;
  activate: UpscaleModelView['activate'];
}) {
  const text = uiText().upscale;
  return (
    <div id="modelCacheList" aria-busy={busy}>
      {rows.map((row) => (
        <div key={row.id} className="layer-actions">
          <span>{translate(row.label).text}</span>
          <Button
            variant="secondary"
            type="button"
            aria-label={fill(row.downloaded ? text.deleteNamed : text.downloadNamed, translate(row.label).text)}
            disabled={busy}
            onClick={() => activate(row)}
          >
            {row.downloaded ? text.deleteModel : text.download}
          </Button>
        </div>
      ))}
    </div>
  );
});

export function UpscaleModelManager({ view, actions }: { view: UpscaleModelView; actions: UpscaleActions }) {
  const text = uiText().upscale;
  const state = useSyncExternalStore(view.subscribe, view.getSnapshot, view.getSnapshot);
  return (
    <details id="upscaleModelManager">
      <summary>{text.manage}</summary>
      <p className="guide" id="modelStorageInfo" role="status">
        {translate(state.info).text}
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
          {text.downloadAll}
        </Button>
        <Button
          variant="secondary"
          id="modelPersist"
          type="button"
          disabled={state.persistDisabled || state.busy}
          onClick={actions.persist}
        >
          {text.keep}
        </Button>
        <Button
          variant="secondary"
          id="runtimeDelete"
          type="button"
          disabled={state.runtimeDisabled || state.busy}
          onClick={actions.deleteRuntime}
        >
          {text.deleteRuntime}
        </Button>
        <Button
          variant="secondary"
          id="modelDownloadCancel"
          type="button"
          hidden={!state.downloading}
          onClick={actions.cancelDownload}
        >
          {text.cancelDownload}
        </Button>
      </div>
      <progress
        id="modelDownloadProgress"
        max={1}
        value={state.downloadProgress ?? undefined}
        aria-label={text.downloadProgress}
        hidden={!state.downloading}
      />
      <p className="guide" id="modelDownloadStatus" role="status" aria-live="polite">
        {translate(state.downloadStatus).text}
      </p>
    </details>
  );
}
