import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { customShareCode } from './custom-share-address.ts';
import { customShareClient, type CustomShareClient } from './custom-share-client.ts';

export function useSharedMission(client?: CustomShareClient) {
  const api = useRef(client ?? customShareClient()).current;
  const [input, setInput] = useState(() => customShareCode(location.href, location.origin) ?? '');
  const [session, setSession] = useState<Awaited<ReturnType<CustomShareClient['read']>>>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | undefined>(undefined);
  // Bind navigation and scrub the initial fragment before the access form is painted.
  useLayoutEffect(() => {
    const consume = () => {
      if (!location.hash) return;
      const code = customShareCode(location.href, location.origin);
      history.replaceState(history.state, '', location.pathname + location.search);
      pending.current?.abort();
      pending.current = undefined;
      setSession(undefined);
      setInput(code ?? '');
      setMessage(code ? '' : 'Enter a valid mission link or access code.');
      setBusy(false);
    };
    window.addEventListener('hashchange', consume);
    consume();
    return () => {
      window.removeEventListener('hashchange', consume);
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
  return { input, setInput, session, setSession, message, busy, open };
}
