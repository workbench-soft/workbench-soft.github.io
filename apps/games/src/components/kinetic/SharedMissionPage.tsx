import { useEffect, useRef, useState } from 'preact/hooks';
import { customShareCode } from '../../kinetic/custom-share-address.ts';
import { customShareClient, type CustomShareClient } from '../../kinetic/custom-share-client.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';

export function SharedMissionPage({ client }: { client?: CustomShareClient }) {
  const api = useRef(client ?? customShareClient()).current;
  const [input, setInput] = useState(() => customShareCode(location.href, location.origin) ?? '');
  const [session, setSession] = useState<PlayerChallenge>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | undefined>(undefined);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    return () => {
      pending.current?.abort();
      pending.current = undefined;
    };
  }, []);
  async function open() {
    if (pending.current) return;
    const code = customShareCode(input, location.origin);
    if (!code) {
      setMessage('Enter a valid player link or access code.');
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setMessage('Opening verified mission…');
    try {
      const result = await api.read(code, controller.signal);
      if (controller.signal.aborted) return;
      setSession(result.challenge);
      setMessage('');
    } catch (error) {
      if (!controller.signal.aborted)
        setMessage(error instanceof Error ? error.message : 'Unable to open shared mission.');
    } finally {
      if (pending.current === controller) {
        pending.current = undefined;
        setBusy(false);
      }
    }
  }
  if (session) return <CustomPlayerPanel challenge={session} onClose={() => setSession(undefined)} />;
  return (
    <section aria-label="Open shared player mission">
      <p>Open a verified custom mission without an account. Your attempt remains local to this device.</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void open();
        }}
      >
        <label>
          Player access link or code
          <input
            ref={field}
            type="password"
            autoComplete="off"
            value={input}
            disabled={busy}
            onInput={(event) => setInput(event.currentTarget.value)}
            required
          />
        </label>
        <button type="submit" disabled={busy || !input.trim()}>
          Open player mission
        </button>
      </form>
      <output aria-live="polite">{message}</output>
      <p>
        If a link was opened here, its secret has been removed from the address bar. Keep the original link to reopen
        it.
      </p>
    </section>
  );
}
