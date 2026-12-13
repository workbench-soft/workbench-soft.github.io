import { useState } from 'preact/hooks';
import { createInvitation, revokeInvitations } from '../../kinetic/private-room-api.ts';
import { roomLink } from '../../kinetic/room-address.ts';
import { RoomRoster } from './RoomRoster.tsx';
import { RoomPendingInvitations } from './RoomPendingInvitations.tsx';
import { tutorialInvitationCreated } from '../../kinetic/tutorial-bridge.ts';
import { roomPanelCopy } from './room-panel-copy.ts';

export function RoomInvitations({ room }: { room: string }) {
  const t = roomPanelCopy();
  const [role, setRole] = useState<'editor' | 'viewer'>('editor');
  const [link, setLink] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  async function issue() {
    setBusy(true);
    setLink('');
    setStatus('');
    try {
      const token = await createInvitation(room, role);
      setLink(roomLink(new URL(location.href), room, token).href);
      setStatus(t.ready);
      tutorialInvitationCreated(room);
    } catch {
      setStatus(t.inviteFailed);
    } finally {
      setBusy(false);
    }
  }
  async function revoke() {
    setBusy(true);
    setLink('');
    setStatus(t.revoking);
    try {
      await revokeInvitations(room);
      setConfirming(false);
      setStatus(t.revoked);
    } catch {
      setStatus(t.revokeFailed);
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    setBusy(true);
    try {
      await navigator.clipboard.writeText(link);
      setStatus(t.copied);
    } catch {
      setStatus(t.copyManual);
    } finally {
      setBusy(false);
    }
  }

  return (
    <details id="private-invitations" lang={t.lang}>
      <summary>{t.title}</summary>
      <label>
        {t.permission}
        <select
          disabled={busy || confirming}
          value={role}
          onChange={(event) => setRole(event.currentTarget.value === 'viewer' ? 'viewer' : 'editor')}
        >
          <option value="editor">{t.editor}</option>
          <option value="viewer">{t.viewer}</option>
        </select>
      </label>
      <button type="button" disabled={busy || confirming} onClick={() => void issue()}>
        {t.create}
      </button>
      {link && (
        <>
          <label>
            {t.link}
            <input readOnly value={link} onFocus={(event) => event.currentTarget.select()} />
          </label>
          <button type="button" disabled={busy || confirming} onClick={() => void copy()}>
            {t.copy}
          </button>
        </>
      )}
      {confirming && <p>{t.revokeWarn}</p>}
      <button type="button" disabled={busy} onClick={() => (confirming ? void revoke() : setConfirming(true))}>
        {confirming ? t.confirmRevoke : t.revoke}
      </button>
      {confirming && (
        <button type="button" disabled={busy} onClick={() => setConfirming(false)}>
          {t.cancelRevoke}
        </button>
      )}
      <output>{status}</output>
      <RoomPendingInvitations room={room} />
      <RoomRoster room={room} />
    </details>
  );
}
