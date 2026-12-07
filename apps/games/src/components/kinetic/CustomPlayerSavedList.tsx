import { useEffect, useRef, useState } from 'preact/hooks';
import { withCustomAttempts } from '../../kinetic/custom-attempt-storage.ts';
import type { SavedCustomAttempt } from '../../kinetic/custom-attempt-record.ts';

type Props = { onOpen: (value: SavedCustomAttempt) => void; disabled: boolean };
export function CustomPlayerSavedList({ onOpen, disabled }: Props) {
  const [attempts, setAttempts] = useState<SavedCustomAttempt[]>([]);
  const [issues, setIssues] = useState<string[]>([]);
  const [message, setMessage] = useState('Loading saved attempts…');
  const [busy, setBusy] = useState(true);
  const active = useRef(false);
  async function refresh(removeId?: string) {
    setBusy(true);
    try {
      const library = await withCustomAttempts(async (store) => {
        if (removeId !== undefined) await store.remove(removeId);
        return store.list();
      });
      if (!active.current) return;
      setAttempts(library.attempts);
      setIssues(library.issues);
      setMessage(library.attempts.length || library.issues.length ? '' : 'No saved attempts yet.');
    } catch {
      if (active.current) setMessage('Saved attempts are unavailable on this device. You can still play a file.');
    } finally {
      if (active.current) setBusy(false);
    }
  }
  useEffect(() => {
    active.current = true;
    void refresh();
    return () => {
      active.current = false;
    };
  }, []);

  function remove(id: string) {
    if (busy || disabled || !confirm('Remove this saved checkpoint from this device?')) return;
    void refresh(id);
  }
  return (
    <section aria-label="Saved custom attempts">
      <h4>Saved attempts on this device</h4>
      <button type="button" disabled={busy || disabled} onClick={() => void refresh()}>
        Refresh saved attempts
      </button>
      <output aria-live="polite">{message}</output>
      {attempts.length > 0 && (
        <ul>
          {attempts.map((attempt) => (
            <li key={attempt.id}>
              {attempt.challenge.level.title} · {attempt.placed.length} added parts ·{' '}
              {new Date(attempt.savedAt).toLocaleString()}
              <button type="button" disabled={busy || disabled} onClick={() => onOpen(attempt)}>
                Resume {attempt.challenge.level.title}
              </button>
              <button type="button" disabled={busy || disabled} onClick={() => remove(attempt.id)}>
                Remove checkpoint
              </button>
            </li>
          ))}
        </ul>
      )}
      {issues.map((id) => (
        <div key={id}>
          <p>A saved checkpoint is damaged or uses an unsupported engine version.</p>
          <button type="button" disabled={busy || disabled} onClick={() => remove(id)}>
            Remove unavailable checkpoint
          </button>
        </div>
      ))}
    </section>
  );
}
