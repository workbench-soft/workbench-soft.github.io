import { useState } from 'preact/hooks';
import type { RoomRole } from '../../shared/machine-participant.ts';
import { privateRoom } from '../../kinetic/room-address.ts';
import { RoomInvitations } from './RoomInvitations.tsx';
import { RoomPolicyControls } from './RoomPolicyControls.tsx';
import type { PolicyPatch, RoomPolicy } from '../../shared/machine-room-policy.ts';

type Props = {
  room: string;
  local?: boolean;
  secure: boolean;
  role?: RoomRole;
  onCreate: () => Promise<void>;
  onPublic: () => void;
  policy?: RoomPolicy;
  onPolicy?: (patch: PolicyPatch) => void;
};

export function RoomAccess({ room, secure, role, local, onCreate, onPublic, policy, onPolicy }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const isPrivate = privateRoom(room);
  async function create() {
    setBusy(true);
    setError('');
    try {
      await onCreate();
    } catch {
      setError('Could not create a private workshop. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-label="Room access">
      <button id="new-workshop" type="button" onClick={onPublic}>
        {local ? 'New online workshop ↗' : 'New workshop ↗'}
      </button>
      <p>
        {local ? 'Local project · not shared' : isPrivate ? 'Private workshop' : 'Public workshop'}
        {role ? ' · ' + role : ''}
      </p>
      <button type="button" disabled={!secure || busy} onClick={() => void create()}>
        {busy ? 'Creating…' : 'New private workshop'}
      </button>
      {!secure && <p>Private workshops require a secure browser.</p>}
      {isPrivate && role === 'owner' && <RoomInvitations key={room} room={room} />}
      {isPrivate && policy && onPolicy && role && (
        <RoomPolicyControls policy={policy} owner={role === 'owner'} onChange={onPolicy} />
      )}
      <output>{error}</output>
    </section>
  );
}
