import * as Dialog from '@radix-ui/react-dialog';
import { useCallback, useLayoutEffect, useRef } from 'react';
import { positionRecentDialog } from '../../../public/paint/modules/recent-dialog.js';
import type { RecentDialogPort } from './recent-dialog-types';

type Props = {
  open: boolean;
  port: RecentDialogPort;
  trigger: HTMLElement;
  close: HTMLElement;
  body: HTMLElement;
  parking: HTMLElement;
};

export function RecentDialog({ open, port, trigger, close, body, parking }: Props) {
  const content = useRef<HTMLDivElement>(null);
  const attachContent = useCallback(
    (node: HTMLDivElement | null) => {
      content.current = node;
      if (node) positionRecentDialog(node, trigger);
    },
    [trigger],
  );
  const attachClose = useCallback(
    (slot: HTMLSpanElement | null) => {
      (slot || parking).append(close);
    },
    [close, parking],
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
            close.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.focus({ preventScroll: true });
          }}
        >
          <div className="recent-heading">
            <Dialog.Title>Recent files</Dialog.Title>
            <span ref={attachClose} />
          </div>
          <div ref={attachBody} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
