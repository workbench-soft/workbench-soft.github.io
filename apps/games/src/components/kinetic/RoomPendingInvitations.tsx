import { useState } from 'preact/hooks';
import { cancelInvitation, listInvitations, type PendingInvitation } from '../../kinetic/private-room-access-api.ts';
import { invitationListCopy } from '../../kinetic/invitation-list-copy.ts';

type Props = { room: string; locale?: string };

// Owners list unused invitations and cancel one; the link token never returns from the server.
export function RoomPendingInvitations({ room, locale }: Props) {
  const copy = invitationListCopy(locale);
  const [items, setItems] = useState<PendingInvitation[]>();
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const time = new Intl.DateTimeFormat(copy.lang, { dateStyle: 'short', timeStyle: 'short' });

  async function update(cancelId?: string) {
    setBusy(true);
    setStatus('');
    try {
      if (cancelId) await cancelInvitation(room, cancelId);
      setItems(await listInvitations(room));
      setSelected('');
      if (cancelId) setStatus(copy.cancelled);
    } catch {
      setStatus(copy.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label={copy.refresh} lang={copy.lang}>
      <button type="button" disabled={busy} onClick={() => void update()}>
        {copy.refresh}
      </button>
      {items?.length === 0 && <p>{copy.empty}</p>}
      {!!items?.length && (
        <ul class="room-invitations">
          {items.map((item) => (
            <li key={item.id}>
              <span>
                {item.role === 'viewer' ? copy.viewer : copy.editor} · {copy.expires}{' '}
                <time dateTime={new Date(item.expiresAt).toISOString()}>{time.format(item.expiresAt)}</time>
              </span>
              <button
                type="button"
                disabled={busy}
                aria-label={copy.cancel + ': ' + (item.role === 'viewer' ? copy.viewer : copy.editor) + ' ' + item.id}
                onClick={() => setSelected(item.id)}
              >
                {copy.cancel}
              </button>
            </li>
          ))}
        </ul>
      )}
      {selected && (
        <fieldset aria-label={copy.cancel}>
          <p>{copy.confirm}</p>
          <button type="button" disabled={busy} onClick={() => void update(selected)}>
            {copy.cancel}
          </button>
          <button type="button" disabled={busy} onClick={() => setSelected('')}>
            {copy.keep}
          </button>
        </fieldset>
      )}
      <output aria-live="polite">{status}</output>
    </section>
  );
}
