import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { getSharedRoomControls } from '../collaboration/shared-room-port';
import { sharedRoomErrorMessage } from '../collaboration/shared-room-errors';
import type { SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedRoomDialog, type SharedRoomDialogKind } from './SharedRoomDialog';
import { SharedRoomButtons } from './SharedRoomButtons';
import { useSharedRoomAction } from './use-shared-room-action';
import { translate } from './translate';

function SharedRoomToolbar({ port }: { port: SharedRoomControlsPort }) {
  const state = useSyncExternalStore(port.subscribe, port.getSnapshot, () => null);
  const [dialog, setDialog] = useState<SharedRoomDialogKind | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const toolbar = useRef<HTMLDivElement | null>(null);
  const action = useSharedRoomAction();
  const unavailable =
    (dialog === 'manage' && state?.role !== 'owner') ||
    (dialog === 'versions' && (state?.mode !== 'shared' || state.canReadGenerations === false));
  useEffect(() => {
    if (!state || unavailable) setDialog(null);
  }, [state, unavailable]);
  if (!state) return null;
  const busy = state.busy || action.busy;
  function open(kind: SharedRoomDialogKind, button: HTMLElement) {
    trigger.current = button;
    setDialog(kind);
  }
  const current = unavailable ? null : dialog;
  return (
    <div className="shared-room-controls" ref={toolbar}>
      <SharedRoomButtons
        state={state}
        port={port}
        busy={busy}
        dialog={current}
        open={open}
        reconnect={() => {
          if (port.reconnect) void action.run(port.reconnect);
        }}
      />
      {!current && (state.error || action.error) && (
        <p role="alert" className="shared-room-error">
          {translate(action.error || sharedRoomErrorMessage(state.error)).text}
        </p>
      )}
      <SharedRoomDialog
        kind={current}
        port={port}
        state={state}
        busy={busy}
        close={() => setDialog(null)}
        trigger={trigger}
        toolbar={toolbar}
      />
    </div>
  );
}

export function SharedRoomControls({ target }: { target: EventTarget }) {
  const slot = getSharedRoomControls(target);
  const port = useSyncExternalStore(slot.subscribe, slot.getSnapshot, () => null);
  return port ? <SharedRoomToolbar port={port} /> : null;
}
