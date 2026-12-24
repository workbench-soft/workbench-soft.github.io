import * as Dialog from '@radix-ui/react-dialog';
import { Button } from '@workbench-soft/web-ui/button';

export function TiltShiftActions({
  labels,
  busy,
  blocked,
  apply,
}: {
  labels: { cancel: string; apply: string };
  busy: boolean;
  blocked: boolean;
  apply: () => void;
}) {
  return (
    <div className="dialog-actions">
      <Dialog.Close asChild>
        <Button variant="secondary" type="button" disabled={busy}>
          {labels.cancel}
        </Button>
      </Dialog.Close>
      <Button variant="secondary" type="button" disabled={busy || blocked} onClick={apply}>
        {labels.apply}
      </Button>
    </div>
  );
}
