import { useState } from 'preact/hooks';
import { isNative } from '../../game/platform.ts';
import { GuestProfileLinkConfirmation } from './GuestProfileLinkConfirmation.tsx';
import { GuestProfileDelete } from './GuestProfileDelete.tsx';
import { GuestProfileUnlink } from './GuestProfileUnlink.tsx';
import { GuestProfileAccount } from './GuestProfileAccount.tsx';
import { GuestProfileSignIn } from './GuestProfileSignIn.tsx';
import { useGuestProfile } from '../../kinetic/use-guest-profile.ts';
import type { GuestProfile, GuestProfileClient } from '../../kinetic/guest-profile-client.ts';
import { guestProfilePanelCopy } from './guest-profile-panel-copy.ts';
import { countText } from './count-text.ts';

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
  const t = guestProfilePanelCopy();
  if (status?.kind === 'disabled') return null;
  return (
    <details class="guest-profile-panel">
      <summary>{t.summary}</summary>
      <p>{t.intro}</p>
      <output>{message}</output>
      {profile && (
        <>
          <output>{countText(t.lang, profile.credits.completed.length, t.completions)}</output>
          {/* Native rooms join with anonymous sockets, so workshop links stay web-only. */}
          {!isNative() && (
            <>
              <button type="button" disabled={busy || !eligible} onClick={() => setConfirmLink(profile.profileId)}>
                {t.link}
              </button>
              {!eligible && <p>{t.joinEditor}</p>}
              {confirmLink === profile.profileId && (
                <GuestProfileLinkConfirmation
                  busy={busy}
                  eligible={eligible}
                  onConfirm={() => {
                    setConfirmLink(undefined);
                    void run(async () => {
                      const link = await api.link(room, profile.profileId);
                      return link.pending ? t.linkedPending : t.delivered;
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
          {t.clearExpired}
        </button>
      )}
      <button type="button" disabled={busy} onClick={refresh}>
        {t.refresh}
      </button>
    </details>
  );
}
