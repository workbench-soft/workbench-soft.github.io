import { useEffect, useRef, useState } from 'preact/hooks';
import {
  guestProfileClient,
  type GuestProfile,
  type GuestProfileClient,
  type GuestProfileStatus,
  type TransferCode,
} from './guest-profile-client.ts';

export function useGuestProfile(onProfile: (profile?: GuestProfile) => void, client?: GuestProfileClient) {
  const api = useRef(client ?? guestProfileClient()).current;
  const [status, setStatus] = useState<GuestProfileStatus>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('Checking profile availability…');
  const [transfer, setTransfer] = useState<TransferCode>();
  const active = useRef(false);
  const running = useRef(false);
  const pending = useRef(false);
  const profile = status?.kind === 'active' ? status.profile : undefined;
  const read = async () => {
    const next = await api.read();
    if (!active.current) return;
    setStatus(next);
    const current = next.kind === 'active' ? next.profile : undefined;
    onProfile(current);
    setTransfer((previous) => (current && previous?.code.startsWith(current.profileId + '.') ? previous : undefined));
  };
  const run = async (work: () => Promise<string | void>, refresh = true) => {
    if (!active.current || running.current) return;
    running.current = true;
    setBusy(true);
    try {
      const result = await work();
      if (refresh) await read();
      if (active.current) setMessage(result ?? '');
    } catch (error) {
      if (!active.current) return;
      setStatus(undefined);
      setTransfer(undefined);
      onProfile(undefined);
      setMessage(error instanceof Error ? error.message : 'Profile unavailable. Try again.');
    } finally {
      running.current = false;
      if (active.current) {
        setBusy(false);
        if (pending.current) {
          pending.current = false;
          void run(read, false);
        }
      }
    }
  };
  const refresh = () => {
    if (running.current) pending.current = true;
    else void run(read, false);
  };
  useEffect(() => {
    active.current = true;
    const visible = () => {
      if (document.visibilityState !== 'hidden') refresh();
    };
    window.addEventListener('focus', visible);
    window.addEventListener('online', visible);
    document.addEventListener('visibilitychange', visible);
    refresh();
    return () => {
      active.current = false;
      pending.current = false;
      window.removeEventListener('focus', visible);
      window.removeEventListener('online', visible);
      document.removeEventListener('visibilitychange', visible);
    };
  }, []);
  useEffect(() => {
    if (status?.kind !== 'active') return;
    const timer = setInterval(() => {
      if (document.visibilityState !== 'hidden' && navigator.onLine !== false) refresh();
    }, 30000);
    return () => clearInterval(timer);
  }, [status?.kind]);
  useEffect(() => {
    if (!transfer) return;
    const timer = setTimeout(() => setTransfer(undefined), Math.max(0, transfer.expiresAt - Date.now()));
    return () => clearTimeout(timer);
  }, [transfer]);
  return { api, profile, status, busy, message, transfer, setTransfer, refresh, run };
}
