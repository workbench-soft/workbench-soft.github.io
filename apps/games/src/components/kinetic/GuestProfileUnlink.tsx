import { useState } from 'preact/hooks';
import type { useGuestProfile } from '../../kinetic/use-guest-profile.ts';

type Props = {
  room: string;
  profileId: string;
  state: Pick<ReturnType<typeof useGuestProfile>, 'api' | 'run' | 'busy'>;
};

export function GuestProfileUnlink({ room, profileId, state }: Props) {
  const [confirmed, setConfirmed] = useState(false);
  const { api, run, busy } = state;
  return (
    <details>
      <summary>Unlink this workshop</summary>
      <p>
        Stop sending future workshop credits to this profile. Credits already delivered or being delivered remain, as do
        the workshop and its earned local credits.
      </p>
      <fieldset disabled={busy}>
        <legend>Confirm unlinking</legend>
        <label>
          <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.currentTarget.checked)} />
          Stop the current workshop-to-profile link.
        </label>
        <button
          type="button"
          disabled={!confirmed}
          onClick={() => {
            setConfirmed(false);
            void run(async () => {
              await api.unlink(room, profileId);
              return 'Workshop unlinked. Future credit delivery stopped.';
            });
          }}
        >
          Confirm unlink workshop
        </button>
      </fieldset>
    </details>
  );
}
