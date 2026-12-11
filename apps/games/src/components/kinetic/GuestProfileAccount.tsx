import { isNative } from '../../game/platform.ts';
import type { useGuestProfile } from '../../kinetic/use-guest-profile.ts';
import { GuestProfileDevices } from './GuestProfileDevices.tsx';
import { GuestProfileOwnerRecovery } from './GuestProfileOwnerRecovery.tsx';
import { GuestProfileProgressSync } from './GuestProfileProgressSync.tsx';
import { guestProfilePanelCopy } from './guest-profile-panel-copy.ts';

type Props = {
  room: string;
  profileId: string;
  state: Pick<ReturnType<typeof useGuestProfile>, 'api' | 'run' | 'busy' | 'transfer' | 'setTransfer'>;
};

// Device access and owner recovery for an active guest profile.
export function GuestProfileAccount({ room, profileId, state }: Props) {
  const { api, run, busy, transfer, setTransfer } = state;
  const t = guestProfilePanelCopy();
  return (
    <>
      <GuestProfileProgressSync profileId={profileId} />
      {!isNative() && <GuestProfileOwnerRecovery room={room} />}
      <GuestProfileDevices
        busy={busy}
        transfer={transfer}
        onTransfer={() => void run(async () => setTransfer(await api.transfer(profileId)), false)}
        onRevoke={() =>
          void run(async () => {
            await api.revokeOthers(profileId);
            setTransfer(undefined);
            return t.revoked;
          })
        }
        onSignOut={() =>
          void run(async () => {
            await api.signOut(profileId);
            setTransfer(undefined);
            return t.signedOut;
          })
        }
      />
    </>
  );
}
