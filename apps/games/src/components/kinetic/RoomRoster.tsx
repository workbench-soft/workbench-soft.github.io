import { useState } from 'preact/hooks';
import type { Participant } from '../../shared/machine-participant.ts';
import { changeMemberRole, getRoster, revokeMember, transferOwnership } from '../../kinetic/private-room-api.ts';
import { roomRolesCopy } from '../../kinetic/room-roles-copy.ts';
import { roomActivityCopy } from '../../kinetic/room-activity-copy.ts';
import { actorName } from '../../kinetic/room-records-format.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { RoomRosterMember } from './RoomRosterMember.tsx';

type Pending = { kind: 'revoke' | 'transfer'; id: string; label: string } | undefined;

/** The owner's participant list: read-only, editing, new owner and revoke, each checked by the room. */
export function RoomRoster({ room, locale }: { room: string; locale?: string }) {
  const copy = roomRolesCopy(locale);
  const people = roomActivityCopy(locale);
  const [members, setMembers] = useState<Participant[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [pending, setPending] = useState<Pending>();

  async function run(action: (() => Promise<void>) | undefined, done: string, reload = true) {
    setBusy(true);
    setStatus('');
    try {
      if (action) await action();
      if (reload) setMembers(await getRoster(room));
      setStatus(done);
      setPending(undefined);
    } catch {
      setStatus(copy.failed);
    } finally {
      setBusy(false);
    }
  }

  const label = (index: number) => actorName(people, { who: index + 1, role: members[index]!.role });
  const confirm = pending && (pending.kind === 'revoke' ? copy.revokeConfirm : copy.transferConfirm);
  return (
    <section aria-label={copy.title} lang={copy.lang}>
      <button type="button" disabled={busy} onClick={() => void run(undefined, copy.updated)}>
        {copy.refresh}
      </button>
      <ul class="room-members">
        {members.map((member, index) => (
          <RoomRosterMember
            key={member.participantId}
            member={member}
            label={label(index)}
            busy={busy}
            copy={copy}
            onRole={(role) => void run(() => changeMemberRole(room, member.participantId, role), copy.roleChanged)}
            onTransfer={() => setPending({ kind: 'transfer', id: member.participantId, label: label(index) })}
            onRevoke={() => setPending({ kind: 'revoke', id: member.participantId, label: label(index) })}
          />
        ))}
      </ul>
      {pending && confirm && (
        <fieldset aria-label={copy.confirmGroup}>
          <p>{fill(confirm, { who: pending.label })}</p>
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void (pending.kind === 'revoke'
                ? run(() => revokeMember(room, pending.id), copy.revoked)
                : run(() => transferOwnership(room, pending.id), copy.transferred, false))
            }
          >
            {pending.kind === 'revoke' ? copy.confirmRevoke : copy.confirmTransfer}
          </button>
          <button type="button" disabled={busy} onClick={() => setPending(undefined)}>
            {copy.cancel}
          </button>
        </fieldset>
      )}
      <output>{status}</output>
    </section>
  );
}
