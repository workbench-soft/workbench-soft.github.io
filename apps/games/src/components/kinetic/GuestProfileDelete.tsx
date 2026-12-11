import { useEffect, useRef, useState } from 'preact/hooks';
import type { useGuestProfile } from '../../kinetic/use-guest-profile.ts';
import { guestProfilePanelCopy } from './guest-profile-panel-copy.ts';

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
  const t = guestProfilePanelCopy();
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
        {t.delete}
      </button>
      {confirming && (
        <fieldset class="guest-profile-delete" disabled={busy}>
          <legend>{t.confirmLegend}</legend>
          <p>{t.deleteWarning}</p>
          <label>
            <input
              ref={checkbox}
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.currentTarget.checked)}
            />
            {t.understand}
          </label>
          <button
            type="button"
            disabled={!confirmed}
            onClick={() =>
              void run(async () => {
                await api.erase(profileId);
                if (onAccepted) onAccepted();
                else trigger.current?.closest('details')?.querySelector('summary')?.focus();
                return t.deleted;
              })
            }
          >
            {t.requestDelete}
          </button>
          <button type="button" onClick={cancel}>
            {t.cancelDelete}
          </button>
        </fieldset>
      )}
    </>
  );
}
