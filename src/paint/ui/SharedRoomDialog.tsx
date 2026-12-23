import * as Dialog from '@radix-ui/react-dialog';
import { PaintModalContent } from './PaintModalContent';
import type { RefObject } from 'react';
import type { SharedRoomControlsPort, SharedRoomState } from '../collaboration/shared-room-types';
import {
  sharedRoomDialogTitles as titles,
  sharedRoomDialogDescriptions as descriptions,
  type SharedRoomDialogKind,
} from './shared-room-dialog-labels';
import { SharedRoomDialogBody } from './SharedRoomDialogBody';
import { SharedRoomFeedback } from './SharedRoomFeedback';
import { revealSharedDialogFocus } from './shared-dialog-focus';
export type { SharedRoomDialogKind } from './shared-room-dialog-labels';
type Props = {
  kind: SharedRoomDialogKind | null;
  port: SharedRoomControlsPort;
  state: SharedRoomState;
  busy: boolean;
  close: () => void;
  trigger: RefObject<HTMLElement | null>;
  toolbar: RefObject<HTMLDivElement | null>;
};

export function SharedRoomDialog({ kind, port, state, busy, close, trigger, toolbar }: Props) {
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
            <PaintModalContent
              className="paint-modal-content shared-room-dialog"
              aria-busy={busy}
              onFocusCapture={revealSharedDialogFocus}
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
              <SharedRoomFeedback error={state.error}>
                <SharedRoomDialogBody kind={kind} port={port} state={state} busy={busy} close={close} />
              </SharedRoomFeedback>
            </PaintModalContent>
          </>
        )}
      </Dialog.Portal>
    </Dialog.Root>
  );
}
