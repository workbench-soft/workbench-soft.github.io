import { useState } from 'preact/hooks';
import type { Participant } from '../../shared/machine-participant.ts';
import { getRoster, revokeMember } from '../../kinetic/private-room-api.ts';

export function RoomRoster({ room }: { room: string }) {
  const [members, setMembers] = useState<Participant[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState('');

  async function refresh(revokeId?: string) {
    setBusy(true);
    setStatus('');
    try {
      if (revokeId) await revokeMember(room, revokeId);
      setMembers(await getRoster(room));
      setStatus(revokeId ? 'Access revoked.' : 'Participant list updated.');
      setSelected('');
    } catch {
      setStatus('Could not update access. Refresh the participant list to check.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Participants">
      <button type="button" disabled={busy} onClick={() => void refresh()}>
        Refresh participants
      </button>
      <ul class="room-members">
        {members.map((member) => (
          <li key={member.participantId}>
            <span>
              {member.role} · {member.participantId.slice(0, 8)}
            </span>
            {member.role !== 'owner' && (
              <button
                type="button"
                disabled={busy}
                aria-label={'Revoke access for ' + member.participantId}
                onClick={() => setSelected(member.participantId)}
              >
                Revoke
              </button>
            )}
          </li>
        ))}
      </ul>
      {selected && (
        <fieldset aria-label="Confirm access revocation">
          <p>Revoke this participant's access and disconnect them?</p>
          <button type="button" disabled={busy} onClick={() => void refresh(selected)}>
            Confirm revoke
          </button>
          <button type="button" disabled={busy} onClick={() => setSelected('')}>
            Cancel
          </button>
        </fieldset>
      )}
      <output>{status}</output>
    </section>
  );
}
