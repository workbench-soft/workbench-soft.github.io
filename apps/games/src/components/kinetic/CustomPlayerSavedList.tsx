import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { withCustomAttempts, type AttemptStoreKind } from '../../kinetic/custom-attempt-storage.ts';
import type { SavedCustomAttempt } from '../../kinetic/custom-attempt-record.ts';

type Props = { onOpen: (value: SavedCustomAttempt) => void; disabled: boolean; kind?: AttemptStoreKind };
export function CustomPlayerSavedList({ onOpen, disabled, kind = 'checkpoint' }: Props) {
  const recovery = kind === 'recovery';
  const [attempts, setAttempts] = useState<SavedCustomAttempt[]>([]);
  const [issues, setIssues] = useState<string[]>([]);
  const [message, setMessage] = useState('Loading saved attempts…');
  const [busy, setBusy] = useState(true);
  const active = useRef<object | undefined>(undefined);
  const refresh = useCallback(
    async (removeId?: string) => {
      const request = {};
      active.current = request;
      setBusy(true);
      try {
        const library = await withCustomAttempts(async (store) => {
          if (removeId !== undefined) await store.remove(removeId);
          return store.list();
        }, kind);
        if (active.current !== request) return;
        setAttempts(library.attempts);
        setIssues(library.issues);
        setMessage(
          library.attempts.length || library.issues.length
            ? ''
            : recovery
              ? 'No automatic recoveries yet.'
              : 'No saved attempts yet.',
        );
      } catch {
        if (active.current === request)
          setMessage('Saved attempts are unavailable on this device. You can still play a file.');
      } finally {
        if (active.current === request) setBusy(false);
      }
    },
    [kind, recovery],
  );
  useEffect(() => {
    void refresh();
    return () => {
      active.current = undefined;
    };
  }, [refresh]);

  function remove(id: string) {
    if (
      busy ||
      disabled ||
      !confirm(recovery ? 'Remove this automatic recovery?' : 'Remove this saved checkpoint from this device?')
    )
      return;
    void refresh(id);
  }
  return (
    <section aria-label={recovery ? 'Automatic custom recoveries' : 'Saved custom attempts'}>
      <h4>{recovery ? 'Automatic recoveries on this device' : 'Saved attempts on this device'}</h4>
      <button type="button" disabled={busy || disabled} onClick={() => void refresh()}>
        {recovery ? 'Refresh recoveries' : 'Refresh saved attempts'}
      </button>
      <output aria-live="polite">{message}</output>
      {attempts.length > 0 && (
        <ul>
          {attempts.map((attempt) => (
            <li key={attempt.id}>
              {attempt.challenge.level.title} · {attempt.placed.length} added parts ·{' '}
              {new Date(attempt.savedAt).toLocaleString()}
              <button type="button" disabled={busy || disabled} onClick={() => onOpen(attempt)}>
                {recovery ? 'Recover ' : 'Resume '}
                {attempt.challenge.level.title}
              </button>
              <button type="button" disabled={busy || disabled} onClick={() => remove(attempt.id)}>
                {recovery ? 'Remove recovery' : 'Remove checkpoint'}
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
