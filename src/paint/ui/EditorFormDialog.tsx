import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import * as Dialog from '@radix-ui/react-dialog';
import { PaintModalContent } from './PaintModalContent';
import { useEffect, useRef, useState } from 'react';
import { EditorFormFields } from './EditorFormFields';
import type { EditorFormRequest, FormValues } from './editor-form-types';
import { Button } from '@workbench-soft/web-ui/button';
import { translate } from './translate';
import { uiText } from './ui-text';

export function EditorFormDialog() {
  const text = uiText().dialog;
  const [request, setRequest] = useState<EditorFormRequest | null>(null);
  const [values, setValues] = useState<FormValues>({});
  const pending = useRef<EditorFormRequest | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function open(detail: EditorFormRequest) {
      if (pending.current) return detail.complete(null);
      trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      pending.current = detail;
      setValues(Object.fromEntries(detail.form.fields.map((field) => [field.id, field.value])));
      setRequest(detail);
    }
    const unregister = registerPaintPort(document, 'editor-form', open);
    return () => {
      unregister();
      pending.current?.complete(null);
      pending.current = null;
    };
  }, []);

  function finish(result: FormValues | null) {
    const current = pending.current;
    pending.current = null;
    setRequest(null);
    current?.complete(result);
  }

  const form = request?.form;
  const error = form?.validate(values) ?? '';
  return (
    <Dialog.Root open={Boolean(form)} onOpenChange={(open) => !open && finish(null)}>
      <Dialog.Portal>
        {form && (
          <>
            <Dialog.Overlay className="paint-modal-overlay" />
            <PaintModalContent
              className="paint-modal-content"
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                if (trigger.current?.isConnected) trigger.current.focus({ preventScroll: true });
              }}
            >
              <Dialog.Title>{translate(form.title).text}</Dialog.Title>
              <Dialog.Description className="guide">{translate(form.description).text}</Dialog.Description>
              <form
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!error) finish(values);
                }}
              >
                <EditorFormFields
                  form={form}
                  values={values}
                  setValue={(id, value) => setValues((previous) => ({ ...previous, [id]: value }))}
                />
                <p className="paint-form-error" role="status">
                  {translate(error).text}
                </p>
                <div className="dialog-actions">
                  <Dialog.Close asChild>
                    <Button variant="secondary" type="button">
                      {text.cancel}
                    </Button>
                  </Dialog.Close>
                  <Button variant="secondary" type="submit" disabled={Boolean(error)}>
                    {translate(form.submitLabel).text}
                  </Button>
                </div>
              </form>
            </PaintModalContent>
          </>
        )}
      </Dialog.Portal>
    </Dialog.Root>
  );
}
