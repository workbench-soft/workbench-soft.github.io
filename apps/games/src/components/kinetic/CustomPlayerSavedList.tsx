import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { withCustomAttempts, type AttemptStoreKind } from '../../kinetic/custom-attempt-storage.ts';
import type { SavedCustomAttempt } from '../../kinetic/custom-attempt-record.ts';
import { customPlayerCopy } from './custom-player-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { countText } from './count-text.ts';

type Props = { onOpen: (value: SavedCustomAttempt) => void; disabled: boolean; kind?: AttemptStoreKind };
export function CustomPlayerSavedList({ onOpen, disabled, kind = 'checkpoint' }: Props) {
  const recovery = kind === 'recovery';
  const t = customPlayerCopy().list;
  const lang = customPlayerCopy().lang;
  const [attempts, setAttempts] = useState<SavedCustomAttempt[]>([]);
  const [issues, setIssues] = useState<string[]>([]);
  const [message, setMessage] = useState(t.loading);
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
        setMessage(library.attempts.length || library.issues.length ? '' : recovery ? t.noRecoveries : t.noAttempts);
      } catch {
        if (active.current === request) setMessage(t.unavailable);
      } finally {
        if (active.current === request) setBusy(false);
      }
    },
    [kind, recovery, t],
  );
  useEffect(() => {
    void refresh();
    return () => {
      active.current = undefined;
    };
  }, [refresh]);

  function remove(id: string) {
    if (busy || disabled || !confirm(recovery ? t.confirmRecovery : t.confirmCheckpoint)) return;
    void refresh(id);
  }
  return (
    <section aria-label={recovery ? t.recoveriesLabel : t.attemptsLabel}>
      <h4>{recovery ? t.recoveriesHeading : t.attemptsHeading}</h4>
      <button type="button" disabled={busy || disabled} onClick={() => void refresh()}>
        {recovery ? t.refreshRecoveries : t.refreshAttempts}
      </button>
      <output aria-live="polite">{message}</output>
      {attempts.length > 0 && (
        <ul>
          {attempts.map((attempt) => (
            <li key={attempt.id}>
              {attempt.challenge.level.title} · {countText(lang, attempt.placed.length, t.added)} ·{' '}
              {new Date(attempt.savedAt).toLocaleString(lang)}
              <button type="button" disabled={busy || disabled} onClick={() => onOpen(attempt)}>
                {fill(recovery ? t.recover : t.resume, { title: attempt.challenge.level.title })}
              </button>
              <button type="button" disabled={busy || disabled} onClick={() => remove(attempt.id)}>
                {recovery ? t.removeRecovery : t.removeCheckpoint}
              </button>
            </li>
          ))}
        </ul>
      )}
      {issues.map((id) => (
        <div key={id}>
          <p>{t.damaged}</p>
          <button type="button" disabled={busy || disabled} onClick={() => remove(id)}>
            {t.removeDamaged}
          </button>
        </div>
      ))}
    </section>
  );
}
