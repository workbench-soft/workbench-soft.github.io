import { useState } from 'preact/hooks';
import type { useGuestProfile } from '../../kinetic/use-guest-profile.ts';
import { guestProfilePanelCopy } from './guest-profile-panel-copy.ts';

type Props = {
  room: string;
  profileId: string;
  state: Pick<ReturnType<typeof useGuestProfile>, 'api' | 'run' | 'busy'>;
};

export function GuestProfileUnlink({ room, profileId, state }: Props) {
  const [confirmed, setConfirmed] = useState(false);
  const { api, run, busy } = state;
  const t = guestProfilePanelCopy();
  return (
    <details>
      <summary>{t.unlinkSummary}</summary>
      <p>{t.unlinkNote}</p>
      <fieldset disabled={busy}>
        <legend>{t.confirmUnlinking}</legend>
        <label>
          <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.currentTarget.checked)} />
          {t.stopLink}
        </label>
        <button
          type="button"
          disabled={!confirmed}
          onClick={() => {
            setConfirmed(false);
            void run(async () => {
              await api.unlink(room, profileId);
              return t.unlinked;
            });
          }}
        >
          {t.confirmUnlink}
        </button>
      </fieldset>
    </details>
  );
}
