import { useRef } from 'preact/hooks';
import { useGuestProfile } from '../../kinetic/use-guest-profile.ts';
import { GuestProfileDelete } from './GuestProfileDelete.tsx';
import { GuestProfileSignIn } from './GuestProfileSignIn.tsx';

export function GuestProfileDeletionPage() {
  const state = useGuestProfile(() => undefined);
  const { api, status, profile, busy, message, run, refresh } = state;
  const feedback = useRef<HTMLOutputElement>(null);
  return (
    <section aria-label="Manage existing guest profile">
      <output ref={feedback} tabIndex={-1}>
        {message}
      </output>
      {status?.kind === 'disabled' && <p>Guest profiles are currently unavailable.</p>}
      {status?.kind === 'signed-out' && (
        <GuestProfileSignIn busy={busy} onRedeem={(code) => void run(() => api.redeem(code))} />
      )}
      {status?.kind === 'expired' && (
        <button type="button" disabled={busy} onClick={() => void run(() => api.signOut())}>
          Clear expired profile session
        </button>
      )}
      {profile && (
        <>
          <p>Connected to your existing guest profile.</p>
          {profile.deletionEnabled ? (
            <GuestProfileDelete
              key={profile.profileId}
              profileId={profile.profileId}
              state={state}
              onAccepted={() => feedback.current?.focus()}
            />
          ) : (
            <p>Profile deletion is currently unavailable. Use the contact option below for assistance.</p>
          )}
        </>
      )}
      <button type="button" disabled={busy} onClick={refresh}>
        Refresh profile status
      </button>
    </section>
  );
}
