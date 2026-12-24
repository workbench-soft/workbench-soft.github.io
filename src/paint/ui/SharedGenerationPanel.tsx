import { useCallback, useEffect, useState } from 'react';
import type { SharedGenerations } from '../collaboration/shared-generation-types';
import type { SharedRoomControlsPort, SharedRoomState } from '../collaboration/shared-room-types';
import { SharedGenerationRows } from './SharedGenerationRows';
import { SharedRevokeButton } from './SharedRevokeButton';
import { useSharedRoomAction } from './use-shared-room-action';
import { SharedRoomActionError } from './SharedRoomFeedback';
import { Button } from '@workbench-soft/web-ui/button';

export function SharedGenerationPanel({
  port,
  state,
  busy,
  close,
}: {
  port: SharedRoomControlsPort;
  state: SharedRoomState;
  busy: boolean;
  close: () => void;
}) {
  const [versions, setVersions] = useState<SharedGenerations | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const action = useSharedRoomAction();
  const refresh = useCallback(async () => {
    if (!port.generations) return;
    setVersions(null);
    const result = await action.run(port.generations);
    if (result) {
      setVersions(result.value);
      setRefreshKey((key) => key + 1);
    }
  }, [port, action.run]);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  async function act(operation: () => Promise<void>, leave: boolean) {
    const result = await action.run(operation);
    if (result) {
      if (leave) close();
      else await refresh();
    }
  }
  const pending = busy || action.busy;
  return (
    <section aria-label="Shared project versions" aria-busy={pending}>
      <p>Current version {versions?.epoch ?? state.epoch ?? '—'}.</p>
      <p className="guide">
        All changes must be confirmed by the server before saving a checkpoint or restoring artwork. Only the previous
        server version is retained; save an export for a lasting backup.
      </p>
      {state.documentVersion === 3 && (
        <p className="guide">
          Opening a previous version leaves the live project and opens a read-only copy for export. Reopen the current
          artwork from Saved shared projects after leaving the copy.
        </p>
      )}
      {state.role === 'owner' && port.checkpoint && (
        <SharedRevokeButton
          label="Save a checkpoint"
          confirm="Save checkpoint and reset undo history"
          warning="A checkpoint keeps the current pixels and editable objects while starting a new shared version. It clears shared undo history and other participants must reopen the project."
          disabled={pending || !state.canCheckpoint}
          run={() => act(port.checkpoint!, true)}
        />
      )}
      {port.generations && (
        <Button
          variant="secondary"
          type="button"
          data-shared-list-focus=""
          disabled={pending}
          onClick={() => void refresh()}
        >
          Refresh previous version
        </Button>
      )}
      {port.generations && !versions && !action.error && <p role="status">Loading previous version…</p>}
      {versions?.retained.length === 0 && <p>No previous server version is available.</p>}
      {versions && (
        <SharedGenerationRows
          key={refreshKey}
          items={versions.retained}
          version={{ epoch: versions.epoch, revision: versions.revision }}
          port={port}
          state={state}
          busy={pending}
          act={act}
        />
      )}
      <SharedRoomActionError error={action.error} />
      <div className="dialog-actions">
        <Button variant="secondary" type="button" disabled={pending} onClick={close}>
          Close
        </Button>
      </div>
    </section>
  );
}
