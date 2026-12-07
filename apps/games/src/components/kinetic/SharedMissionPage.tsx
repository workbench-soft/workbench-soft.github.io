import { useEffect, useRef, useState } from 'preact/hooks';
import { customShareCode } from '../../kinetic/custom-share-address.ts';
import { customShareClient, type CustomShareClient } from '../../kinetic/custom-share-client.ts';
import { CustomMissionViewer } from './CustomMissionViewer.tsx';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { CustomSharedEditor } from './CustomSharedEditor.tsx';

export function SharedMissionPage({ client }: { client?: CustomShareClient }) {
  const api = useRef(client ?? customShareClient()).current;
  const [input, setInput] = useState(() => customShareCode(location.href, location.origin) ?? '');
  const [session, setSession] = useState<Awaited<ReturnType<CustomShareClient['read']>>>();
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
      setMessage('Enter a valid mission link or access code.');
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setMessage('Opening verified mission…');
    try {
      const result = await api.read(code, controller.signal);
      if (controller.signal.aborted) return;
      setSession(result);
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
  if (session?.mode === 'editor')
    return (
      <CustomSharedEditor
        challenge={session.challenge}
        revisionId={session.revisionId}
        onClose={() => setSession(undefined)}
      />
    );
  if (session)
    return session.mode === 'viewer' ? (
      <CustomMissionViewer challenge={session.challenge} onClose={() => setSession(undefined)} />
    ) : (
      <CustomPlayerPanel challenge={session.challenge} onClose={() => setSession(undefined)} />
    );
  return (
    <section aria-label="Open shared mission">
      <p>Open a verified custom mission without an account. Your attempt remains local to this device.</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void open();
        }}
      >
        <label>
          Mission access link or code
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
          Open shared mission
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
