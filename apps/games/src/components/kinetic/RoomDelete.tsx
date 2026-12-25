import { useEffect, useRef, useState } from 'preact/hooks';
import { deleteRoom } from '../../kinetic/room-delete.ts';
import { roomDeleteCopy } from '../../kinetic/room-delete-copy.ts';

type Props = { room: string; onDeleted: () => void; remove?: (room: string) => Promise<void> };

/** The owner deletes the room after a second, separate button. Focus starts on the safe choice. */
export function RoomDelete({ room, onDeleted, remove = deleteRoom }: Props) {
  const t = roomDeleteCopy();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const open = useRef<HTMLButtonElement>(null);
  const keep = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (asking) keep.current?.focus();
  }, [asking]);

  async function confirm() {
    setBusy(true);
    setError('');
    try {
      await remove(room);
      onDeleted();
    } catch {
      setError(t.failed);
      setBusy(false);
    }
  }

  return (
    <div lang={t.lang}>
      <button ref={open} type="button" class="danger" disabled={asking} onClick={() => setAsking(true)}>
        {t.remove}
      </button>
      {asking && (
        <fieldset aria-label={t.remove} class="room-delete">
          <p id="room-delete-warning">{t.warn}</p>
          <button
            ref={keep}
            type="button"
            disabled={busy}
            aria-describedby="room-delete-warning"
            onClick={() => {
              setAsking(false);
              setError('');
              requestAnimationFrame(() => open.current?.focus());
            }}
          >
            {t.cancel}
          </button>
          <button type="button" class="danger" disabled={busy} onClick={() => void confirm()}>
            {t.confirm}
          </button>
        </fieldset>
      )}
      <output>{error}</output>
    </div>
  );
}
