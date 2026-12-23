import * as Dialog from '@radix-ui/react-dialog';
import { PaintModalContent } from './PaintModalContent';
import { useCallback } from 'react';
import type { RefObject } from 'react';

type Props = {
  open: boolean;
  formHost: HTMLElement;
  parking: HTMLElement;
  cancel: () => void;
  trigger: RefObject<HTMLElement | null>;
};

export function UpscaleDialog({ open, formHost, parking, cancel, trigger }: Props) {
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
          <div className="eyebrow">Neural super-resolution</div>
          <Dialog.Title>AI upscale image</Dialog.Title>
          <Dialog.Description className="guide">
            Enlarge the visible image with a neural model. Local models process it on this device; private SeedVR2 sends
            the image to your configured ComfyUI instance.
          </Dialog.Description>
          <div ref={attach} />
        </PaintModalContent>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
