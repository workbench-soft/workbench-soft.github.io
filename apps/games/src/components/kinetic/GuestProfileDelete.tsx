import { useEffect, useRef, useState } from 'preact/hooks';
import type { useGuestProfile } from '../../kinetic/use-guest-profile.ts';

type Props = {
  profileId: string;
  onAccepted?: () => void;
  state: Pick<ReturnType<typeof useGuestProfile>, 'api' | 'run' | 'busy'>;
};

export function GuestProfileDelete({ profileId, state, onAccepted }: Props) {
  const { api, run, busy } = state;
  const [confirming, setConfirming] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const checkbox = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (confirming) checkbox.current?.focus();
  }, [confirming]);
  function cancel() {
    setConfirming(false);
    setConfirmed(false);
    trigger.current?.focus();
  }
  return (
    <>
      <button
        ref={trigger}
        type="button"
        disabled={busy}
        aria-expanded={confirming}
        onClick={() => (confirming ? cancel() : setConfirming(true))}
      >
        Delete guest profile
      </button>
      {confirming && (
        <fieldset class="guest-profile-delete" disabled={busy}>
          <legend>Confirm permanent profile deletion</legend>
          <p>
            This removes profile achievements, owned published missions and profile links, and revokes every device and
            unused transfer code. Shared workshop history and local workshop credits remain. This cannot be undone.
          </p>
          <label>
            <input
              ref={checkbox}
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.currentTarget.checked)}
            />
            I understand that my guest profile will be permanently deleted.
          </label>
          <button
            type="button"
            disabled={!confirmed}
            onClick={() =>
              void run(async () => {
                await api.erase(profileId);
                if (onAccepted) onAccepted();
                else trigger.current?.closest('details')?.querySelector('summary')?.focus();
                return 'Profile deletion requested. All devices revoked; data cleanup continues.';
              })
            }
          >
            Request permanent deletion
          </button>
          <button type="button" onClick={cancel}>
            Cancel deletion
          </button>
        </fieldset>
      )}
    </>
  );
}
