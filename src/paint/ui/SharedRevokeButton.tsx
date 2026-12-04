import { useId } from 'react';
import { focusAfterSharedRemoval } from './shared-action-focus';
import { useSharedConfirmation } from './use-shared-confirmation';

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
  if (!confirming)
    return (
      <button type="button" ref={trigger} disabled={disabled} onClick={() => change(true)}>
        {label}
      </button>
    );
  return (
    <div className="shared-revoke-confirm">
      <p role="alert" id={description}>
        {warning}
      </p>
      <div className="shared-project-actions">
        <button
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
        </button>
        <button type="button" ref={cancel} disabled={disabled} onClick={() => change(false)}>
          Cancel
        </button>
      </div>
    </div>
  );
}
