import type { SharedRoomControlsPort, SharedRoomState } from '../collaboration/shared-room-types';
import type { SharedRoomDialogKind } from './SharedRoomDialog';
import { uiText } from './ui-text';

type Props = {
  state: SharedRoomState;
  port: SharedRoomControlsPort;
  busy: boolean;
  dialog: SharedRoomDialogKind | null;
  open: (kind: SharedRoomDialogKind, button: HTMLElement) => void;
  reconnect: () => void;
};

export function SharedRoomButtons({ state, port, busy, dialog, open, reconnect }: Props) {
  const { room } = uiText();
  const choices: [SharedRoomDialogKind, string][] = [];
  if (state.mode !== 'shared') {
    choices.push(['share', room.share], ['join', room.join]);
    if (port.recoveries) choices.push(['recovery', room.saved]);
  } else if (state.role === 'owner') choices.push(['manage', room.manage]);
  if (
    state.mode === 'shared' &&
    ((state.documentVersion === 2 && state.canReadGenerations !== false) ||
      (state.documentVersion === 3 && state.canReadGenerations === true)) &&
    (port.generations || port.checkpoint)
  )
    choices.push(['versions', room.versions]);
  return (
    <div className="commands" role="group" aria-label={room.actions}>
      {choices.map(([kind, label]) => (
        <button
          key={kind}
          type="button"
          disabled={busy}
          data-shared-recovery-trigger={kind === 'recovery' ? '' : undefined}
          aria-haspopup="dialog"
          aria-expanded={dialog === kind}
          onClick={(event) => open(kind, event.currentTarget)}
        >
          {label}
        </button>
      ))}
      {state.canReconnect && port.reconnect && (
        <button type="button" disabled={busy} onClick={reconnect}>
          {room.reconnect}
        </button>
      )}
      {(state.mode === 'creating' || state.mode === 'joining') && (
        <span role="status">{state.mode === 'creating' ? room.creating : room.joining}</span>
      )}
    </div>
  );
}
