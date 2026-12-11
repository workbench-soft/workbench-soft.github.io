import { useState } from 'preact/hooks';
import { isNative } from '../../game/platform.ts';
import { GuestProfileLinkConfirmation } from './GuestProfileLinkConfirmation.tsx';
import { GuestProfileDelete } from './GuestProfileDelete.tsx';
import { GuestProfileUnlink } from './GuestProfileUnlink.tsx';
import { GuestProfileAccount } from './GuestProfileAccount.tsx';
import { GuestProfileSignIn } from './GuestProfileSignIn.tsx';
import { useGuestProfile } from '../../kinetic/use-guest-profile.ts';
import type { GuestProfile, GuestProfileClient } from '../../kinetic/guest-profile-client.ts';

type Props = {
  room: string;
  eligible: boolean;
  onProfile: (profile?: GuestProfile) => void;
  client?: GuestProfileClient;
};

export function GuestProfilePanel({ room, eligible, onProfile, client }: Props) {
  const state = useGuestProfile(onProfile, client);
  const { api, profile, status, busy, message, refresh, run } = state;
  const [confirmLink, setConfirmLink] = useState<string>();
  if (status?.kind === 'disabled') return null;
  return (
    <details class="guest-profile-panel">
      <summary>Guest profile and device transfer</summary>
      <p>Verified profile achievements stay separate from this device and shared workshop history.</p>
      <output>{message}</output>
      {profile && (
        <>
          <output>{profile.credits.completed.length} verified profile completions</output>
          {/* Native rooms join with anonymous sockets, so workshop links stay web-only. */}
          {!isNative() && (
            <>
              <button type="button" disabled={busy || !eligible} onClick={() => setConfirmLink(profile.profileId)}>
                Link or check this workshop
              </button>
              {!eligible && <p>Join this workshop as an editor to link its earned credits.</p>}
              {confirmLink === profile.profileId && (
                <GuestProfileLinkConfirmation
                  busy={busy}
                  eligible={eligible}
                  onConfirm={() => {
                    setConfirmLink(undefined);
                    void run(async () => {
                      const link = await api.link(room, profile.profileId);
                      return link.pending
                        ? 'Workshop linked. Credit delivery pending; check again to confirm.'
                        : 'Workshop credits delivered.';
                    });
                  }}
                  onCancel={() => setConfirmLink(undefined)}
                />
              )}
              {eligible && (
                <GuestProfileUnlink
                  key={room + ':' + profile.profileId}
                  room={room}
                  profileId={profile.profileId}
                  state={state}
                />
              )}
            </>
          )}
          {profile.deletionEnabled && (
            <GuestProfileDelete key={profile.profileId} profileId={profile.profileId} state={state} />
          )}
          <GuestProfileAccount key={profile.profileId} room={room} profileId={profile.profileId} state={state} />
        </>
      )}
      {status?.kind === 'signed-out' && (
        <GuestProfileSignIn
          busy={busy}
          onCreate={() => void run(api.create)}
          onRedeem={(code) => void run(() => api.redeem(code))}
        />
      )}
      {status?.kind === 'expired' && (
        <button type="button" disabled={busy} onClick={() => void run(() => api.signOut())}>
          Clear expired profile session
        </button>
      )}
      <button type="button" disabled={busy} onClick={refresh}>
        Refresh profile progress
      </button>
    </details>
  );
}
