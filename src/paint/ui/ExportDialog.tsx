import * as Dialog from '@radix-ui/react-dialog';
import { useRef } from 'react';
import { PaintModalContent } from './PaintModalContent';
import { ExportFields } from './ExportFields';
import { useExportDialog } from './use-export-dialog';
import type { RegisterExportView } from './export-types';
import { Button } from '@workbench-soft/web-ui/button';
import { uiText } from './ui-text';

export function ExportDialog({ register }: { register: RegisterExportView }) {
  const text = uiText().dialog;
  const state = useExportDialog(register);
  const title = useRef<HTMLHeadingElement>(null);
  return (
    <Dialog.Root open={state.open} onOpenChange={(open) => !open && state.close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="paint-modal-overlay" />
        <PaintModalContent
          id="exportDialog"
          className="paint-modal-content paint-export-dialog"
          data-wbs-theme="paint-dark"
          aria-busy={state.busy}
          onOpenAutoFocus={(event) => {
            if (!title.current) return;
            event.preventDefault();
            title.current.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            state.trigger.current?.focus({ preventScroll: true });
          }}
        >
          <div className="eyebrow">{text.finish}</div>
          <Dialog.Title ref={title} tabIndex={-1}>
            {text.exportTitle}
          </Dialog.Title>
          <Dialog.Description className="guide">{text.exportHelp}</Dialog.Description>
          <form
            id="exportForm"
            onSubmit={(event) => {
              event.preventDefault();
              void state.submit();
            }}
          >
            <ExportFields values={state.values} change={state.change} scale={state.scale} />
            <p id="exportError" role="alert">
              {state.error}
            </p>
            <div className="dialog-actions">
              <Dialog.Close asChild>
                <Button variant="secondary" id="exportCancel" type="button">
                  {text.cancel}
                </Button>
              </Dialog.Close>
              <Button variant="primary" id="exportConfirm" type="submit" disabled={state.busy}>
                {text.download}
              </Button>
            </div>
          </form>
        </PaintModalContent>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
