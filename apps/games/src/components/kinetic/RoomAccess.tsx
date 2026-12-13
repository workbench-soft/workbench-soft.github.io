import { useState } from 'preact/hooks';
import type { RoomRole } from '../../shared/machine-participant.ts';
import { privateRoom } from '../../kinetic/room-address.ts';
import { RoomInvitations } from './RoomInvitations.tsx';
import { RoomPolicyControls } from './RoomPolicyControls.tsx';
import type { PolicyPatch, RoomPolicy } from '../../shared/machine-room-policy.ts';
import { roomActivityCopy } from '../../kinetic/room-activity-copy.ts';
import { roomPanelCopy } from './room-panel-copy.ts';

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
  const t = roomPanelCopy();
  async function create() {
    setBusy(true);
    setError('');
    try {
      await onCreate();
    } catch {
      setError(t.createFailed);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-label={t.accessAria} lang={t.lang}>
      <button id="new-workshop" type="button" onClick={onPublic}>
        {local ? t.newOnline : t.newWorkshop}
      </button>
      <p>
        {local ? t.localNotShared : isPrivate ? t.private : t.public}
        {role ? ' · ' + roomActivityCopy().roles[role] : ''}
      </p>
      <button type="button" disabled={!secure || busy} onClick={() => void create()}>
        {busy ? t.creating : t.newPrivate}
      </button>
      {!secure && <p>{t.secureNeeded}</p>}
      {isPrivate && role === 'owner' && <RoomInvitations key={room} room={room} />}
      {isPrivate && policy && onPolicy && role && (
        <RoomPolicyControls policy={policy} owner={role === 'owner'} onChange={onPolicy} />
      )}
      <output>{error}</output>
    </section>
  );
}
