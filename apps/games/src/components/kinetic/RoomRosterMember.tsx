import type { Participant } from '../../shared/machine-participant.ts';
import type { RoomRolesCopy } from '../../kinetic/room-roles-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type Props = {
  member: Participant;
  label: string;
  busy: boolean;
  copy: RoomRolesCopy;
  onRole: (role: 'editor' | 'viewer') => void;
  onTransfer: () => void;
  onRevoke: () => void;
};

/** One participant with the owner's actions; the owner's own row has none. */
export function RoomRosterMember({ member, label, busy, copy, onRole, onTransfer, onRevoke }: Props) {
  if (member.role === 'owner') {
    return (
      <li>
        <span>{label}</span>
      </li>
    );
  }
  const viewer = member.role === 'viewer';
  return (
    <li>
      <span>{label}</span>
      <button type="button" disabled={busy} onClick={() => onRole(viewer ? 'editor' : 'viewer')}>
        {viewer ? copy.makeEditor : copy.makeViewer}
      </button>
      <button type="button" disabled={busy} onClick={onTransfer}>
        {copy.makeOwner}
      </button>
      <button type="button" disabled={busy} aria-label={fill(copy.revokeLabel, { who: label })} onClick={onRevoke}>
        {copy.revoke}
      </button>
    </li>
  );
}
