import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import * as Dialog from '@radix-ui/react-dialog';
import { PaintModalContent } from './PaintModalContent';
import { useEffect, useRef, useState } from 'react';
import type { RenameLayerRequest } from './layer-types';
import { Button } from '@workbench-soft/web-ui/button';
import { uiText } from './ui-text';

export function RenameLayerDialog() {
  const text = uiText().dialog;
  const [request, setRequest] = useState<RenameLayerRequest | null>(null);
  const [name, setName] = useState('');
  const trigger = useRef<HTMLElement | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function open(detail: RenameLayerRequest) {
      trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setName(detail.name);
      setRequest(detail);
    }
    return registerPaintPort(document, 'rename-layer', open);
  }, []);

  return (
    <Dialog.Root open={request !== null} onOpenChange={(open) => !open && setRequest(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="paint-modal-overlay" />
        <PaintModalContent
          className="paint-modal-content"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            input.current?.focus();
            input.current?.select();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (trigger.current?.isConnected) trigger.current.focus({ preventScroll: true });
            else document.getElementById('layerRename')?.focus({ preventScroll: true });
          }}
        >
          <Dialog.Title>{text.renameTitle}</Dialog.Title>
          <Dialog.Description className="guide">{text.renameHelp}</Dialog.Description>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!request || !name.trim()) return;
              request.complete(name);
              setRequest(null);
            }}
          >
            <label>
              {text.layerName}
              <input ref={input} type="text" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <div className="dialog-actions">
              <Dialog.Close asChild>
                <Button variant="secondary" type="button">
                  {text.cancel}
                </Button>
              </Dialog.Close>
              <Button variant="secondary" type="submit" disabled={!name.trim()}>
                {text.rename}
              </Button>
            </div>
          </form>
        </PaintModalContent>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
