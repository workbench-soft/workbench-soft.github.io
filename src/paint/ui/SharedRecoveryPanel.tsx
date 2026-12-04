import { useCallback, useEffect, useState } from 'react';
import type { SharedRecovery, SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedRecoveryRows } from './SharedRecoveryRows';
import { useSharedRoomAction } from './use-shared-room-action';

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
  async function open(id: string, cached: boolean) {
    const operation = cached ? port.recover : port.resume;
    if (!operation) return;
    const result = await action.run(() => operation(id));
    if (result) close();
  }
  async function forget(id: string) {
    if (!port.forget) return;
    const result = await action.run(() => port.forget!(id));
    if (result) setItems((previous) => previous?.filter((item) => item.id !== id) ?? null);
  }
  const pending = busy || action.busy;
  return (
    <section aria-label="Saved shared projects" aria-busy={pending}>
      <p className="guide">
        Opening a cached copy is read only and sends no artwork to the service. Reconnecting checks your access and can
        send pending changes.
      </p>
      <button type="button" disabled={pending} onClick={() => void refresh()}>
        Refresh saved projects
      </button>
      {!items && !action.error && <p role="status">Loading saved shared projects…</p>}
      {items?.length === 0 && <p>No shared projects are saved on this device.</p>}
      {items && <SharedRecoveryRows items={items} port={port} busy={pending} open={open} forget={forget} />}
      {action.error && (
        <p role="alert" className="paint-form-error">
          {action.error}
        </p>
      )}
      <div className="dialog-actions">
        <button type="button" disabled={pending} onClick={close}>
          Close
        </button>
      </div>
    </section>
  );
}
