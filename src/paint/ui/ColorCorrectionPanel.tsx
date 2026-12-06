import { useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { correctionCopy } from './color-correction-copy';
import type { ColorCorrectionPanelSession } from './color-correction-panel-types';
import { useColorCorrectionPanel } from './use-color-correction-panel';
import { CorrectionPanelControls } from './CorrectionPanelControls';
import { CorrectionAnalysisColumn } from './CorrectionAnalysisColumn';

export function ColorCorrectionPanel({
  session,
  onClose,
}: {
  session: ColorCorrectionPanelSession;
  onClose: () => void;
}) {
  const model = useColorCorrectionPanel(session);
  const copy = correctionCopy(session.locale);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const pending = useRef(false);
  const trigger = useRef(document.activeElement instanceof HTMLElement ? document.activeElement : null);
  function cancel() {
    if (pending.current) return;
    model.cancelAuto();
    session.cancel();
    onClose();
  }
  async function apply() {
    if (pending.current || model.autoBusy) return;
    pending.current = true;
    setBusy(true);
    setError(false);
    try {
      await session.apply(model.settings, model.enabled);
      onClose();
    } catch {
      pending.current = false;
      setBusy(false);
      setError(true);
    }
  }
  return (
    <Dialog.Root open onOpenChange={(open) => !open && cancel()}>
      <Dialog.Portal>
        <Dialog.Overlay className="paint-modal-overlay" />
        <Dialog.Content
          className="paint-modal-content"
          data-paint-modal=""
          style={{ width: 'min(920px, 94vw)', maxWidth: '94vw' }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.current?.focus({ preventScroll: true });
          }}
          onEscapeKeyDown={(event) => {
            if (pending.current) event.preventDefault();
          }}
          onPointerDownOutside={(event) => event.preventDefault()}
        >
          <Dialog.Title>{copy.title}</Dialog.Title>
          <Dialog.Description className="guide">{copy.description}</Dialog.Description>
          <p className="guide">
            {copy.target}: {session.target}
            {session.targetKind === 'selection' ? ' · ' + copy.selectionTarget : ''}
          </p>
          <fieldset disabled={busy} style={{ border: 0, minWidth: 0, padding: 0, margin: 0 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
                gap: 16,
              }}
            >
              <CorrectionAnalysisColumn model={model} copy={copy} locale={session.locale} />
              <CorrectionPanelControls model={model} copy={copy} />
            </div>
          </fieldset>
          {error && <p role="alert">{copy.error}</p>}
          {busy && <p role="status">{copy.applying}</p>}
          <div className="dialog-actions">
            <button type="button" disabled={busy} onClick={model.reset}>
              {copy.reset}
            </button>
            <button type="button" disabled={busy} onClick={cancel}>
              {copy.cancel}
            </button>
            <button type="button" disabled={busy || model.autoBusy || !model.dirty} onClick={() => void apply()}>
              {copy.apply}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
