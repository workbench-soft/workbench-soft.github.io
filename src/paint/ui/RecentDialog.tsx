import * as Dialog from '@radix-ui/react-dialog';
import { useCallback, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { positionRecentDialog } from '../../../public/paint/modules/recent-dialog.js';
import type { RecentDialogPort } from './recent-dialog-types';

type Props = {
  open: boolean;
  port: RecentDialogPort;
  trigger: HTMLElement;
  body: HTMLElement;
  parking: HTMLElement;
};

export function RecentDialog({ open, port, trigger, body, parking }: Props) {
  const content = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const canDismiss = useSyncExternalStore(port.subscribe, port.canDismiss);
  const attachContent = useCallback(
    (node: HTMLDivElement | null) => {
      content.current = node;
      if (node) positionRecentDialog(node, trigger);
    },
    [trigger],
  );
  const attachBody = useCallback(
    (slot: HTMLDivElement | null) => {
      (slot || parking).append(body);
    },
    [body, parking],
  );
  useLayoutEffect(() => {
    if (!open) return;
    const position = () => {
      if (content.current) positionRecentDialog(content.current, trigger);
    };
    position();
    window.addEventListener('resize', position);
    return () => window.removeEventListener('resize', position);
  }, [open, trigger]);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && port.requestClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="paint-modal-overlay paint-recent-overlay" />
        <Dialog.Content
          ref={attachContent}
          id="recoveryPanel"
          className="paint-modal-content"
          data-paint-modal=""
          aria-describedby={undefined}
          onEscapeKeyDown={(event) => {
            if (!port.canDismiss()) event.preventDefault();
          }}
          onPointerDownOutside={(event) => {
            if (!port.canDismiss()) event.preventDefault();
          }}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            close.current?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.focus({ preventScroll: true });
          }}
        >
          <div className="recent-heading">
            <Dialog.Title>Recent files</Dialog.Title>
            <button
              ref={close}
              id="recentClose"
              type="button"
              aria-label="Close recent files"
              aria-disabled={!canDismiss}
              data-paint-react=""
              onClick={port.requestClose}
            >
              Close
            </button>
          </div>
          <div ref={attachBody} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
