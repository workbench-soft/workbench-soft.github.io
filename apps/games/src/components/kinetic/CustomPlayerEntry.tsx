import { useEffect, useRef, useState } from 'preact/hooks';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import type { Part } from '../../shared/machine.ts';
import type { ReferenceWire } from '../../shared/machine-puzzle-builder.ts';
import type { SavedCustomAttempt } from '../../kinetic/custom-attempt-record.ts';
import { CustomPlayerSavedList } from './CustomPlayerSavedList.tsx';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { customErrorText } from '../../kinetic/custom-error-copy.ts';
import { customPlayerCopy } from './custom-player-copy.ts';

export function CustomPlayerEntry() {
  const [session, setSession] = useState<{
    challenge: PlayerChallenge;
    initial?: Part[];
    initialWires?: ReferenceWire[];
  }>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef<object | undefined>(undefined);
  const input = useRef<HTMLInputElement>(null);
  const restore = useRef(false);
  const t = customPlayerCopy();
  useEffect(
    () => () => {
      pending.current = undefined;
    },
    [],
  );
  useEffect(() => {
    if (!session && restore.current) {
      restore.current = false;
      input.current?.focus();
    }
  }, [session]);

  async function open(file: File) {
    if (pending.current) return;
    const request = {};
    pending.current = request;
    setBusy(true);
    setMessage(t.reading);
    try {
      const { readPlayerSession } = await import('../../kinetic/custom-player-file.ts');
      const value = await readPlayerSession(file);
      if (pending.current !== request) return;
      setSession({ challenge: value.challenge, initial: value.placed, initialWires: value.wires });
      setMessage('');
      restore.current = true;
    } catch (error) {
      if (pending.current === request) setMessage(customErrorText(error));
    } finally {
      if (pending.current === request) {
        pending.current = undefined;
        setBusy(false);
      }
    }
  }

  function resume(attempt: SavedCustomAttempt) {
    if (pending.current) return;
    restore.current = true;
    setMessage('');
    setSession({ challenge: attempt.challenge, initial: attempt.placed, initialWires: attempt.wires });
  }

  return (
    <section class="custom-mission" aria-label={t.section}>
      {!session && (
        <label>
          {t.open}
          <input
            ref={input}
            type="file"
            accept=".json,application/json"
            disabled={busy}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = '';
              if (file) void open(file);
            }}
          />
        </label>
      )}
      {message && <output aria-live="polite">{message}</output>}
      {!session && (
        <>
          <CustomPlayerSavedList disabled={busy} onOpen={resume} />
          <CustomPlayerSavedList kind="recovery" disabled={busy} onOpen={resume} />
        </>
      )}
      {session && <CustomPlayerPanel {...session} onClose={() => setSession(undefined)} />}
    </section>
  );
}
