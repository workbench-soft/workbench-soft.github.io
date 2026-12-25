import { useId } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Button } from '@workbench-soft/web-ui/button';
import { PaintModalContent } from './PaintModalContent';
import type { EditorLiquifySession } from '../editor/liquify-local-session';
import { paintLanguage } from './paint-language';
import { correctionCopy } from './color-correction-copy';
import { liquifyCopy } from './liquify-copy';
import { LiquifyControls } from './LiquifyControls';
import { LiquifyStatus } from './LiquifyStatus';
import { useLiquifySession } from './use-liquify-session';

type Props = { session: EditorLiquifySession; locale: string; close: () => void; restoreFocus: () => void };

export function LiquifyPanel({ session, locale, close, restoreFocus }: Props) {
  const copy = correctionCopy(locale);
  const labels = liquifyCopy(locale);
  const keys = useId();
  const liquify = useLiquifySession(session, close);
  const { mounted, state, busy, painting } = liquify;
  return (
    <Dialog.Root open onOpenChange={(open) => !open && !busy && mounted?.commands.cancel()}>
      <Dialog.Portal>
        <Dialog.Overlay className="paint-modal-overlay" />
        <PaintModalContent
          lang={paintLanguage(locale)}
          className="paint-modal-content liquify-dialog"
          data-wbs-theme="paint-dark"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            restoreFocus();
          }}
          onEscapeKeyDown={(event) => {
            // The first Escape drops an unfinished keyboard stroke. The next one closes.
            if (busy || painting) event.preventDefault();
          }}
          onPointerDownOutside={(event) => event.preventDefault()}
        >
          <Dialog.Title>{labels.title}</Dialog.Title>
          <Dialog.Description className="guide">{labels.description}</Dialog.Description>
          <div className="liquify-layout">
            <div
              ref={liquify.viewport}
              className="liquify-viewport"
              role="application"
              aria-label={labels.canvas}
              aria-describedby={keys}
              tabIndex={0}
            />
            {mounted && state && (
              <LiquifyControls mounted={mounted} state={state} busy={busy} copy={copy} labels={labels} />
            )}
          </div>
          <p id={keys} className="guide">
            {labels.keys}
          </p>
          <LiquifyStatus
            state={state}
            busy={busy}
            painting={painting}
            applying={copy.applying}
            applyError={session.shared ? labels.sharedApplyError : labels.applyError}
            labels={labels}
          />
          <div className="dialog-actions">
            <Button variant="secondary" type="button" disabled={busy} onClick={() => mounted?.commands.cancel()}>
              {copy.cancel}
            </Button>
            <Button variant="primary" type="button" disabled={busy || !state?.canApply} onClick={liquify.apply}>
              {copy.apply}
            </Button>
          </div>
        </PaintModalContent>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
