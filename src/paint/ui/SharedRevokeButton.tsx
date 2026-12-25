import { useId } from 'react';
import { focusAfterSharedRemoval } from './shared-action-focus';
import { useSharedConfirmation } from './use-shared-confirmation';
import { Button } from '@workbench-soft/web-ui/button';
import { uiText } from './ui-text';

export function SharedRevokeButton({
  label,
  confirm,
  warning,
  disabled,
  run,
}: {
  label: string;
  confirm: string;
  warning: string;
  disabled: boolean;
  run: () => Promise<void>;
}) {
  const { confirming, trigger, cancel, change } = useSharedConfirmation();
  const description = useId();
  const { room } = uiText();
  if (!confirming)
    return (
      <Button variant="secondary" type="button" ref={trigger} disabled={disabled} onClick={() => change(true)}>
        {label}
      </Button>
    );
  return (
    <div className="shared-revoke-confirm">
      <p role="alert" id={description}>
        {warning}
      </p>
      <div className="shared-project-actions">
        <Button
          variant="secondary"
          type="button"
          disabled={disabled}
          aria-describedby={description}
          onClick={(event) => {
            const restore = focusAfterSharedRemoval(event.currentTarget);
            void run().then(() => {
              change(false);
              restore();
            });
          }}
        >
          {confirm}
        </Button>
        <Button variant="secondary" type="button" ref={cancel} disabled={disabled} onClick={() => change(false)}>
          {room.cancel}
        </Button>
      </div>
    </div>
  );
}
