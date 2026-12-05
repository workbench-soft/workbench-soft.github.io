import { useCallback, useEffect, useRef, useState } from 'react';
import { sharedRoomErrorMessage } from '../collaboration/shared-room-errors';

export function useSharedRoomAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const running = useRef(false);
  const generation = useRef(0);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      running.current = false;
      generation.current++;
    };
  }, []);

  const run = useCallback(async function run<T>(action: () => Promise<T>): Promise<{ value: T } | undefined> {
    if (running.current || !mounted.current) return;
    const request = ++generation.current;
    running.current = true;
    setBusy(true);
    setError('');
    try {
      const value = await action();
      if (mounted.current && request === generation.current) return { value };
    } catch (cause) {
      if (mounted.current && request === generation.current) setError(sharedRoomErrorMessage(cause));
    } finally {
      if (mounted.current && request === generation.current) {
        running.current = false;
        setBusy(false);
      }
    }
  }, []);
  return { busy, error, run };
}
