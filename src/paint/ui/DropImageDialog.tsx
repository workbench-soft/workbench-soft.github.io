import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import * as Dialog from '@radix-ui/react-dialog';
import { PaintModalContent } from './PaintModalContent';
import { useEffect, useRef, useState } from 'react';
import type { DropChoiceRequest, DropMode } from '../engine/file-drop-policy';
import { Button } from '@workbench-soft/web-ui/button';

export function DropImageDialog() {
  const [request, setRequest] = useState<DropChoiceRequest | null>(null);
  const pending = useRef<DropChoiceRequest | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  function finish(mode: DropMode | null) {
    const current = pending.current;
    pending.current = null;
    setRequest(null);
    current?.complete(mode);
  }

  useEffect(() => {
    const unregister = registerPaintPort(document, 'drop-image', (detail: DropChoiceRequest) => {
      if (pending.current) {
        detail.complete(null);
        return;
      }
      trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      pending.current = detail;
      setRequest(detail);
    });
    return () => {
      unregister();
      pending.current?.complete(null);
      pending.current = null;
    };
  }, []);

  const multiple = (request?.count ?? 0) > 1;
  return (
    <Dialog.Root open={request !== null} onOpenChange={(open) => !open && finish(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="paint-modal-overlay" />
        <PaintModalContent
          className="paint-modal-content"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (trigger.current?.isConnected && trigger.current !== document.body)
              trigger.current.focus({ preventScroll: true });
            else document.getElementById('stage')?.focus({ preventScroll: true });
          }}
        >
          <Dialog.Title>Import {multiple ? 'dropped images' : 'dropped image'}</Dialog.Title>
          <Dialog.Description className="guide">
            Add to the current artwork or replace it. Undo restores the previous artwork.
            {multiple && ' When replacing, the first image sets the canvas and the rest become layers.'}
          </Dialog.Description>
          <div className="dialog-actions">
            <Dialog.Close asChild>
              <Button variant="secondary" type="button">
                Cancel
              </Button>
            </Dialog.Close>
            <Button variant="secondary" type="button" onClick={() => finish('replace')}>
              Replace all
            </Button>
            <Button variant="primary" type="button" onClick={() => finish('layer')}>
              {multiple ? 'New layers' : 'New layer'}
            </Button>
          </div>
        </PaintModalContent>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
