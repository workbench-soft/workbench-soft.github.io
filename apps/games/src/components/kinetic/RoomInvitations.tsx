import { useState } from 'preact/hooks';
import { createInvitation } from '../../kinetic/private-room-api.ts';
import { roomLink } from '../../kinetic/room-address.ts';
import { RoomRoster } from './RoomRoster.tsx';
import { tutorialInvitationCreated } from '../../kinetic/tutorial-bridge.ts';

export function RoomInvitations({ room }: { room: string }) {
  const [role, setRole] = useState<'editor' | 'viewer'>('editor');
  const [link, setLink] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function issue() {
    setBusy(true);
    setLink('');
    setStatus('');
    try {
      const token = await createInvitation(room, role);
      setLink(roomLink(new URL(location.href), room, token).href);
      setStatus('Single-use invitation ready. Expires in 24 hours.');
      tutorialInvitationCreated(room);
    } catch {
      setStatus('Could not create an invitation. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setStatus('Invitation copied.');
    } catch {
      setStatus('Select and copy the invitation link below.');
    }
  }

  return (
    <details id="private-invitations">
      <summary>Invitations and access</summary>
      <label>
        Invitation permission
        <select
          value={role}
          onChange={(event) => setRole(event.currentTarget.value === 'viewer' ? 'viewer' : 'editor')}
        >
          <option value="editor">Editor</option>
          <option value="viewer">Viewer (read only)</option>
        </select>
      </label>
      <button type="button" disabled={busy} onClick={() => void issue()}>
        Create invitation
      </button>
      {link && (
        <>
          <label>
            Invitation link
            <input readOnly value={link} onFocus={(event) => event.currentTarget.select()} />
          </label>
          <button type="button" onClick={() => void copy()}>
            Copy invitation
          </button>
        </>
      )}
      <output>{status}</output>
      <RoomRoster room={room} />
    </details>
  );
}
