import { useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { PaintModalContent } from './PaintModalContent';
import { correctionTargetCopy } from './color-correction-target-copy';
import { correctionCopy } from './color-correction-copy';
import type { CorrectionOpenOptions, ColorCorrectionPanelSession } from './color-correction-panel-types';
import { useColorCorrectionPanel } from './use-color-correction-panel';
import { useCorrectionSessionActions } from './use-correction-session-actions';
import { CorrectionAutoControls, CorrectionPanelControls } from './CorrectionPanelControls';
import { CorrectionAnalysisColumn } from './CorrectionAnalysisColumn';
import { CorrectionStackActions } from './CorrectionStackActions';
import { CorrectionPanelFooter } from './CorrectionPanelFooter';

export function ColorCorrectionPanel({
  session,
  onClose,
  onOpenRecord,
  switching,
  switchError,
}: {
  session: ColorCorrectionPanelSession;
  onClose: () => void;
  onOpenRecord: (options: CorrectionOpenOptions) => void;
  switching: boolean;
  switchError?: string;
}) {
  const model = useColorCorrectionPanel(session);
  const actions = useCorrectionSessionActions(session, model, onClose);
  const labels = correctionTargetCopy(session.locale);
  const baseCopy = correctionCopy(session.locale);
  const composition = session.targetKind === 'composition';
  const copy = composition ? { ...baseCopy, preview: labels.preview, description: labels.description } : baseCopy;
  const fullScope = switching || actions.busy ? undefined : session.fullScope;
  const trigger = useRef(document.activeElement instanceof HTMLElement ? document.activeElement : null);
  return (
    <Dialog.Root open onOpenChange={(open) => !open && !switching && actions.cancel()}>
      <Dialog.Portal>
        <Dialog.Overlay className="paint-modal-overlay" />
        <PaintModalContent
          className="paint-modal-content"
          data-correction-target={session.targetKind ?? 'layer'}
          data-correction-mode={session.mode}
          data-correction-index={session.index}
          style={{ width: 'min(920px, 94vw)', maxWidth: '94vw' }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.current?.focus({ preventScroll: true });
          }}
          onEscapeKeyDown={(event) => {
            if (actions.pending.current || switching) event.preventDefault();
          }}
          onPointerDownOutside={(event) => event.preventDefault()}
        >
          <Dialog.Title>{copy.title}</Dialog.Title>
          <Dialog.Description className="guide">{copy.description}</Dialog.Description>
          <p className="guide">
            {copy.target}: {composition ? labels.composition : session.target}
            {session.targetKind === 'selection' ? ' · ' + copy.selectionTarget : ''}
          </p>
          {switching && <p role="status">{copy.loading}</p>}
          {switchError && <p role="alert">{switchError}</p>}
          <CorrectionStackActions
            copy={copy}
            session={session}
            disabled={switching || actions.busy || model.autoBusy}
            dirty={model.dirty}
            onOpen={onOpenRecord}
            onRemove={() => void actions.remove()}
            onBake={() => void actions.bake()}
            onReorder={(direction) => void actions.reorder(direction)}
          />
          <fieldset disabled={switching || actions.busy} style={{ border: 0, minWidth: 0, padding: 0, margin: 0 }}>
            <CorrectionAutoControls model={model} copy={copy} />
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
                gap: 16,
              }}
            >
              <CorrectionAnalysisColumn {...{ model, copy, locale: session.locale, fullScope }} />
              <CorrectionPanelControls model={model} copy={copy} />
            </div>
          </fieldset>
          {actions.error && <p role="alert">{copy.error}</p>}
          {actions.busy && <p role="status">{copy.applying}</p>}
          <CorrectionPanelFooter
            copy={copy}
            busy={switching || actions.busy}
            autoBusy={model.autoBusy}
            dirty={model.canApply}
            reset={model.reset}
            cancel={actions.cancel}
            apply={() => void actions.apply()}
          />
        </PaintModalContent>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
