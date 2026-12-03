import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useRef, useState } from 'react';

type RenameRequest = { name: string; complete: (name: string) => void };

export function RenameLayerDialog() {
  const [request, setRequest] = useState<RenameRequest | null>(null);
  const [name, setName] = useState('');
  const trigger = useRef<HTMLElement | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function open(event: Event) {
      const detail = (event as CustomEvent<RenameRequest>).detail;
      event.preventDefault();
      trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setName(detail.name);
      setRequest(detail);
    }
    document.addEventListener('paint:rename-layer', open);
    return () => document.removeEventListener('paint:rename-layer', open);
  }, []);

  return (
    <Dialog.Root open={request !== null} onOpenChange={(open) => !open && setRequest(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="paint-modal-overlay" />
        <Dialog.Content
          className="paint-modal-content"
          data-paint-modal=""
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
          <Dialog.Title>Rename layer</Dialog.Title>
          <Dialog.Description className="guide">Choose a name to identify this layer.</Dialog.Description>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!request || !name.trim()) return;
              request.complete(name);
              setRequest(null);
            }}
          >
            <label>
              Layer name
              <input ref={input} type="text" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <div className="dialog-actions">
              <Dialog.Close asChild>
                <button type="button">Cancel</button>
              </Dialog.Close>
              <button type="submit" disabled={!name.trim()}>
                Rename
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
