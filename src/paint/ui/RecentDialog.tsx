import * as Dialog from '@radix-ui/react-dialog';
import { PaintModalContent } from './PaintModalContent';
import { useCallback, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { positionRecentDialog } from '../../../public/paint/modules/recent-dialog.js';
import type { RecentDialogPort } from './recent-dialog-types';
import { uiText } from './ui-text';

type Props = {
  open: boolean;
  port: RecentDialogPort;
  body: HTMLElement;
  parking: HTMLElement;
};

export function RecentDialog({ open, port, body, parking }: Props) {
  const text = uiText().dialog;
  const content = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const canDismiss = useSyncExternalStore(port.subscribe, port.canDismiss);
  const attachContent = useCallback(
    (node: HTMLDivElement | null) => {
      content.current = node;
      if (node) positionRecentDialog(node, port.getTrigger());
    },
    [port],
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
      if (content.current) positionRecentDialog(content.current, port.getTrigger());
    };
    position();
    window.addEventListener('resize', position);
    return () => window.removeEventListener('resize', position);
  }, [open, port]);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && port.requestClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="paint-modal-overlay paint-recent-overlay" />
        <PaintModalContent
          ref={attachContent}
          id="recoveryPanel"
          className="paint-modal-content"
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
            port.getTrigger().focus({ preventScroll: true });
          }}
        >
          <div className="recent-heading">
            <Dialog.Title>{text.recentFiles}</Dialog.Title>
            <button
              ref={close}
              id="recentClose"
              type="button"
              aria-label={text.recentClose}
              aria-disabled={!canDismiss}
              data-paint-react=""
              onClick={port.requestClose}
            >
              {text.close}
            </button>
          </div>
          <div ref={attachBody} />
        </PaintModalContent>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
