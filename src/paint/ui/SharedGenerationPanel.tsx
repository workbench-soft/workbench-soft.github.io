import { useCallback, useEffect, useState } from 'react';
import type { SharedGenerations } from '../collaboration/shared-generation-types';
import type { SharedRoomControlsPort, SharedRoomState } from '../collaboration/shared-room-types';
import { SharedGenerationRows } from './SharedGenerationRows';
import { SharedRevokeButton } from './SharedRevokeButton';
import { useSharedRoomAction } from './use-shared-room-action';
import { SharedRoomActionError } from './SharedRoomFeedback';
import { Button } from '@workbench-soft/web-ui/button';
import { fill, uiText } from './ui-text';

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
  const [retained, setRetained] = useState<SharedGenerations | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const action = useSharedRoomAction();
  const refresh = useCallback(async () => {
    if (!port.generations) return;
    setRetained(null);
    const result = await action.run(port.generations);
    if (result) {
      setRetained(result.value);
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
  const { room, versions } = uiText();
  const pending = busy || action.busy;
  return (
    <section aria-label={room.versionsTitle} aria-busy={pending}>
      <p>{fill(versions.current, retained?.epoch ?? state.epoch ?? '—')}</p>
      <p className="guide">{versions.help}</p>
      {state.documentVersion === 3 && <p className="guide">{versions.openHelp}</p>}
      {state.role === 'owner' && port.checkpoint && (
        <SharedRevokeButton
          label={versions.checkpoint}
          confirm={versions.checkpointConfirm}
          warning={versions.checkpointHelp}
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
          {versions.refresh}
        </Button>
      )}
      {port.generations && !retained && !action.error && <p role="status">{versions.loading}</p>}
      {retained?.retained.length === 0 && <p>{versions.none}</p>}
      {retained && (
        <SharedGenerationRows
          key={refreshKey}
          items={retained.retained}
          version={{ epoch: retained.epoch, revision: retained.revision }}
          port={port}
          state={state}
          busy={pending}
          act={act}
        />
      )}
      <SharedRoomActionError error={action.error} />
      <div className="dialog-actions">
        <Button variant="secondary" type="button" disabled={pending} onClick={close}>
          {room.close}
        </Button>
      </div>
    </section>
  );
}
