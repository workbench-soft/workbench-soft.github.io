import { useState } from 'react';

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
  const [confirming, setConfirming] = useState(false);
  if (!confirming)
    return (
      <button type="button" disabled={disabled} onClick={() => setConfirming(true)}>
        {label}
      </button>
    );
  return (
    <div className="shared-revoke-confirm">
      <p role="alert">{warning}</p>
      <div className="shared-project-actions">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            void run().then(() => setConfirming(false));
          }}
        >
          {confirm}
        </button>
        <button type="button" disabled={disabled} onClick={() => setConfirming(false)}>
          Cancel
        </button>
      </div>
    </div>
  );
}
