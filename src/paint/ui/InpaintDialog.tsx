import * as Dialog from '@radix-ui/react-dialog';
import { PaintModalContent } from './PaintModalContent';
import { useCallback, useRef } from 'react';
import type { RefObject } from 'react';
import { attachInpaintDrag } from '../../../public/paint/modules/inpaint-popover.js';
import type { InpaintMode } from './inpaint-dialog-types';
import { uiText } from './ui-text';

type Props = {
  open: boolean;
  mode: InpaintMode;
  formHost: HTMLElement;
  parking: HTMLElement;
  cancel: () => void;
  trigger: RefObject<HTMLElement | null>;
};

export function InpaintDialog({ open, mode, formHost, parking, cancel, trigger }: Props) {
  const copy = uiText().inpaint;
  const floating = mode.mode === 'floating';
  const title = useRef<HTMLDivElement>(null);
  const dispose = useRef<(() => void) | null>(null);
  const attach = useCallback(
    (slot: HTMLDivElement | null) => {
      (slot || parking).append(formHost);
    },
    [formHost, parking],
  );
  const attachContent = useCallback(
    (node: HTMLDivElement | null) => {
      dispose.current?.();
      dispose.current = null;
      if (node && title.current && mode.mode === 'floating') {
        dispose.current = attachInpaintDrag(node, title.current, mode.anchor);
      }
    },
    [mode],
  );
  return (
    <Dialog.Root modal={!floating} open={open} onOpenChange={(next) => !next && cancel()}>
      <Dialog.Portal>
        {!floating && <Dialog.Overlay className="paint-modal-overlay" />}
        <PaintModalContent
          ref={attachContent}
          id="aiDialog"
          className={'paint-modal-content paint-inpaint-dialog' + (floating ? ' inpaint-floating' : '')}
          data-paint-react=""
          blocksEditor={!floating}
          aria-describedby={undefined}
          onInteractOutside={(event) => event.preventDefault()}
          onOpenAutoFocus={(event) => {
            if (floating) event.preventDefault();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const next = floating ? document.getElementById('stage') : trigger.current;
            next?.focus({ preventScroll: true });
          }}
        >
          <div className="eyebrow">{copy.eyebrow}</div>
          <div id="aiTitle" ref={title}>
            <Dialog.Title>{copy.title}</Dialog.Title>
          </div>
          <div ref={attach} />
        </PaintModalContent>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
