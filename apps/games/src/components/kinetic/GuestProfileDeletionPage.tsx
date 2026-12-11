import { useRef } from 'preact/hooks';
import { useGuestProfile } from '../../kinetic/use-guest-profile.ts';
import { GuestProfileDelete } from './GuestProfileDelete.tsx';
import { GuestProfileSignIn } from './GuestProfileSignIn.tsx';
import { guestProfilePanelCopy } from './guest-profile-panel-copy.ts';

export function GuestProfileDeletionPage() {
  const state = useGuestProfile(() => undefined);
  const { api, status, profile, busy, message, run, refresh } = state;
  const feedback = useRef<HTMLOutputElement>(null);
  const t = guestProfilePanelCopy();
  return (
    <section aria-label={t.manage}>
      <output ref={feedback} tabIndex={-1}>
        {message}
      </output>
      {status?.kind === 'disabled' && <p>{t.unavailable}</p>}
      {status?.kind === 'signed-out' && (
        <GuestProfileSignIn busy={busy} onRedeem={(code) => void run(() => api.redeem(code))} />
      )}
      {status?.kind === 'expired' && (
        <button type="button" disabled={busy} onClick={() => void run(() => api.signOut())}>
          {t.clearExpired}
        </button>
      )}
      {profile && (
        <>
          <p>{t.connected}</p>
          {profile.deletionEnabled ? (
            <GuestProfileDelete
              key={profile.profileId}
              profileId={profile.profileId}
              state={state}
              onAccepted={() => feedback.current?.focus()}
            />
          ) : (
            <p>{t.deleteUnavailable}</p>
          )}
        </>
      )}
      <button type="button" disabled={busy} onClick={refresh}>
        {t.refreshStatus}
      </button>
    </section>
  );
}
