import * as Dialog from '@radix-ui/react-dialog';
import { PaintModalContent } from './PaintModalContent';
import { useCallback } from 'react';
import type { RefObject } from 'react';
import { uiText } from './ui-text';

type Props = {
  open: boolean;
  formHost: HTMLElement;
  parking: HTMLElement;
  cancel: () => void;
  trigger: RefObject<HTMLElement | null>;
};

export function UpscaleDialog({ open, formHost, parking, cancel, trigger }: Props) {
  const text = uiText().upscale;
  // The form and its canvas survive close/reopen, including pending cache callbacks.
  const attach = useCallback(
    (slot: HTMLDivElement | null) => {
      (slot || parking).append(formHost);
    },
    [formHost, parking],
  );
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && cancel()}>
      <Dialog.Portal>
        <Dialog.Overlay className="paint-modal-overlay" />
        <PaintModalContent
          id="upscaleDialog"
          className="paint-modal-content paint-upscale-dialog"
          onPointerDownOutside={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.current?.focus({ preventScroll: true });
          }}
        >
          <div className="eyebrow">{text.eyebrow}</div>
          <Dialog.Title>{text.title}</Dialog.Title>
          <Dialog.Description className="guide">{text.help}</Dialog.Description>
          <div ref={attach} />
        </PaintModalContent>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
