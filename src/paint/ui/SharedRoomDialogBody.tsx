import type { SharedRoomControlsPort, SharedRoomState } from '../collaboration/shared-room-types';
import type { SharedRoomDialogKind } from './shared-room-dialog-labels';
import { JoinProjectForm } from './JoinProjectForm';
import { ShareProjectForm } from './ShareProjectForm';
import { SharedInviteManager } from './SharedInviteManager';
import { SharedMemberManager } from './SharedMemberManager';
import { SharedRecoveryPanel } from './SharedRecoveryPanel';
import { SharedGenerationPanel } from './SharedGenerationPanel';
import { Button } from '@workbench-soft/web-ui/button';
import { uiText } from './ui-text';

export function SharedRoomDialogBody({
  kind,
  port,
  state,
  busy,
  close,
}: {
  kind: SharedRoomDialogKind;
  port: SharedRoomControlsPort;
  state: SharedRoomState;
  busy: boolean;
  close: () => void;
}) {
  const props = { port, busy, close };
  if (kind === 'share') return <ShareProjectForm {...props} />;
  if (kind === 'join') return <JoinProjectForm {...props} />;
  if (kind === 'recovery') return <SharedRecoveryPanel {...props} />;
  if (kind === 'versions') return <SharedGenerationPanel {...props} state={state} />;
  const { room } = uiText();
  return (
    <>
      <SharedInviteManager port={port} busy={busy} />
      <SharedMemberManager port={port} busy={busy} />
      <div className="dialog-actions">
        <Button variant="secondary" type="button" disabled={busy} onClick={close}>
          {room.close}
        </Button>
      </div>
    </>
  );
}
