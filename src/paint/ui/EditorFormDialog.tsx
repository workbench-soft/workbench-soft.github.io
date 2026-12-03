import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useRef, useState } from 'react';
import { EditorFormFields } from './EditorFormFields';
import type { EditorFormRequest, FormValues } from './editor-form-types';

export function EditorFormDialog() {
  const [request, setRequest] = useState<EditorFormRequest | null>(null);
  const [values, setValues] = useState<FormValues>({});
  const pending = useRef<EditorFormRequest | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function open(event: Event) {
      const detail = (event as CustomEvent<EditorFormRequest>).detail;
      event.preventDefault();
      if (pending.current) return detail.complete(null);
      trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      pending.current = detail;
      setValues(Object.fromEntries(detail.form.fields.map((field) => [field.id, field.value])));
      setRequest(detail);
    }
    document.addEventListener('paint:editor-form', open);
    return () => {
      document.removeEventListener('paint:editor-form', open);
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
            <Dialog.Content
              className="paint-modal-content"
              data-paint-modal=""
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                if (trigger.current?.isConnected) trigger.current.focus({ preventScroll: true });
              }}
            >
              <Dialog.Title>{form.title}</Dialog.Title>
              <Dialog.Description className="guide">{form.description}</Dialog.Description>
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
                  {error}
                </p>
                <div className="dialog-actions">
                  <Dialog.Close asChild>
                    <button type="button">Cancel</button>
                  </Dialog.Close>
                  <button type="submit" disabled={Boolean(error)}>
                    {form.submitLabel}
                  </button>
                </div>
              </form>
            </Dialog.Content>
          </>
        )}
      </Dialog.Portal>
    </Dialog.Root>
  );
}
