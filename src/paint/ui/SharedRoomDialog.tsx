import * as Dialog from '@radix-ui/react-dialog';
import type { RefObject } from 'react';
import type { SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { JoinProjectForm } from './JoinProjectForm';
import { ShareProjectForm } from './ShareProjectForm';
import { SharedInviteManager } from './SharedInviteManager';
import { SharedMemberManager } from './SharedMemberManager';
import { SharedRecoveryPanel } from './SharedRecoveryPanel';

export type SharedRoomDialogKind = 'share' | 'join' | 'manage' | 'recovery';
const titles = {
  share: 'Share this project',
  join: 'Join a shared project',
  manage: 'Manage sharing',
  recovery: 'Saved shared projects',
};
const descriptions = {
  share: 'Review the artwork before allowing its upload.',
  join: 'Use a private invitation from the project owner.',
  manage: 'Create invitations and manage access to this project.',
  recovery: 'Reconnect to a saved project or open a cached copy for export.',
};
type Props = {
  kind: SharedRoomDialogKind | null;
  port: SharedRoomControlsPort;
  busy: boolean;
  close: () => void;
  trigger: RefObject<HTMLElement | null>;
  toolbar: RefObject<HTMLDivElement | null>;
};

export function SharedRoomDialog({ kind, port, busy, close, trigger, toolbar }: Props) {
  return (
    <Dialog.Root
      open={kind !== null}
      onOpenChange={(open) => {
        if (!open && !busy) close();
      }}
    >
      <Dialog.Portal>
        {kind && (
          <>
            <Dialog.Overlay className="paint-modal-overlay" />
            <Dialog.Content
              className="paint-modal-content shared-room-dialog"
              data-paint-modal=""
              aria-busy={busy}
              onEscapeKeyDown={(event) => {
                if (busy) event.preventDefault();
              }}
              onPointerDownOutside={(event) => {
                if (busy) event.preventDefault();
              }}
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                const ownerDocument = toolbar.current?.ownerDocument ?? trigger.current?.ownerDocument;
                const element = trigger.current?.isConnected
                  ? trigger.current
                  : (toolbar.current?.querySelector<HTMLElement>('button:not(:disabled)') ??
                    ownerDocument?.querySelector<HTMLElement>('.shared-project > summary, #stage'));
                element?.focus({ preventScroll: true });
              }}
            >
              <Dialog.Title>{titles[kind]}</Dialog.Title>
              <Dialog.Description className="guide">{descriptions[kind]}</Dialog.Description>
              {kind === 'share' && <ShareProjectForm port={port} busy={busy} close={close} />}
              {kind === 'join' && <JoinProjectForm port={port} busy={busy} close={close} />}
              {kind === 'recovery' && <SharedRecoveryPanel port={port} busy={busy} close={close} />}
              {kind === 'manage' && (
                <>
                  <SharedInviteManager port={port} busy={busy} />
                  <SharedMemberManager port={port} busy={busy} />
                  <div className="dialog-actions">
                    <button type="button" disabled={busy} onClick={close}>
                      Close
                    </button>
                  </div>
                </>
              )}
            </Dialog.Content>
          </>
        )}
      </Dialog.Portal>
    </Dialog.Root>
  );
}
