import { useCallback, useEffect, useState } from 'react';
import type { SharedRecovery, SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedRecoveryRows } from './SharedRecoveryRows';
import { useSharedRoomAction } from './use-shared-room-action';
import { SharedRoomActionError } from './SharedRoomFeedback';
import { Button } from '@workbench-soft/web-ui/button';
import { uiText } from './ui-text';

export function SharedRecoveryPanel({
  port,
  busy,
  close,
}: {
  port: SharedRoomControlsPort;
  busy: boolean;
  close: () => void;
}) {
  const [items, setItems] = useState<readonly SharedRecovery[] | null>(null);
  const action = useSharedRoomAction();
  const refresh = useCallback(async () => {
    if (!port.recoveries) return;
    const result = await action.run(port.recoveries);
    if (result) setItems(result.value);
  }, [port, action.run]);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  async function open(id: string, cached: boolean | 'current' | 'candidate' | 'retry') {
    const operation =
      cached === 'current'
        ? port.openCurrent
        : cached === 'candidate'
          ? port.recoverGenerationDraft
          : cached === 'retry'
            ? port.retryGeneration
            : cached
              ? port.recover
              : port.resume;
    if (!operation) return;
    const result = await action.run(() => operation(id));
    if (result) close();
  }
  async function forget(id: string) {
    if (!port.forget) return;
    const result = await action.run(() => port.forget!(id));
    if (result) setItems((previous) => previous?.filter((item) => item.id !== id) ?? null);
  }
  async function discard(id: string, requestId?: string) {
    if (!port.discardGenerationDraft) return;
    const result = await action.run(() =>
      requestId ? port.discardGenerationDraft!(id, requestId) : port.discardGenerationDraft!(id),
    );
    if (result) await refresh();
  }
  const pending = busy || action.busy;
  const { room, versions } = uiText();
  return (
    <section aria-label={room.saved} aria-busy={pending}>
      <p className="guide">{versions.savedHelp}</p>
      <Button
        variant="secondary"
        type="button"
        data-shared-list-focus=""
        disabled={pending}
        onClick={() => void refresh()}
      >
        {versions.refreshSaved}
      </Button>
      {!items && !action.error && <p role="status">{versions.loadingSaved}</p>}
      {items?.length === 0 && <p>{versions.noSaved}</p>}
      {items && (
        <SharedRecoveryRows items={items} port={port} busy={pending} open={open} forget={forget} discard={discard} />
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
