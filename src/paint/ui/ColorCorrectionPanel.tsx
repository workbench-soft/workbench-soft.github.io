import { useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { correctionCopy } from './color-correction-copy';
import type { CorrectionOpenOptions, ColorCorrectionPanelSession } from './color-correction-panel-types';
import { useColorCorrectionPanel } from './use-color-correction-panel';
import { useCorrectionSessionActions } from './use-correction-session-actions';
import { CorrectionPanelControls } from './CorrectionPanelControls';
import { CorrectionAnalysisColumn } from './CorrectionAnalysisColumn';
import { CorrectionStackActions } from './CorrectionStackActions';
import { CorrectionPanelFooter } from './CorrectionPanelFooter';

export function ColorCorrectionPanel({
  session,
  onClose,
  onOpenRecord,
}: {
  session: ColorCorrectionPanelSession;
  onClose: () => void;
  onOpenRecord: (options: CorrectionOpenOptions) => void;
}) {
  const model = useColorCorrectionPanel(session);
  const actions = useCorrectionSessionActions(session, model, onClose);
  const copy = correctionCopy(session.locale);
  const trigger = useRef(document.activeElement instanceof HTMLElement ? document.activeElement : null);
  return (
    <Dialog.Root open onOpenChange={(open) => !open && actions.cancel()}>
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
            if (actions.pending.current) event.preventDefault();
          }}
          onPointerDownOutside={(event) => event.preventDefault()}
        >
          <Dialog.Title>{copy.title}</Dialog.Title>
          <Dialog.Description className="guide">{copy.description}</Dialog.Description>
          <p className="guide">
            {copy.target}: {session.target}
            {session.targetKind === 'selection' ? ' · ' + copy.selectionTarget : ''}
          </p>
          <CorrectionStackActions
            copy={copy}
            session={session}
            disabled={actions.busy || model.autoBusy}
            dirty={model.dirty}
            onOpen={onOpenRecord}
            onRemove={() => void actions.remove()}
            onReorder={(direction) => void actions.reorder(direction)}
          />
          <fieldset disabled={actions.busy} style={{ border: 0, minWidth: 0, padding: 0, margin: 0 }}>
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
          {actions.error && <p role="alert">{copy.error}</p>}
          {actions.busy && <p role="status">{copy.applying}</p>}
          <CorrectionPanelFooter
            copy={copy}
            busy={actions.busy}
            autoBusy={model.autoBusy}
            dirty={model.dirty}
            reset={model.reset}
            cancel={actions.cancel}
            apply={() => void actions.apply()}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
