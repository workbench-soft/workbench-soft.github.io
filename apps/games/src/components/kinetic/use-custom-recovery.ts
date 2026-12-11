import { useEffect, useRef, useState } from 'preact/hooks';
import type { Part } from '../../shared/machine.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { withCustomAttempts } from '../../kinetic/custom-attempt-storage.ts';
import { customErrorText } from '../../kinetic/custom-error-copy.ts';

type RecoveryState = { kind: 'idle' | 'saving' | 'saved' | 'failed'; message: string };

export function useCustomRecovery(challenge: PlayerChallenge) {
  const [state, setState] = useState<RecoveryState>({
    kind: 'idle',
    message: 'Edits are saved automatically on this device.',
  });
  const id = useRef<string | undefined>(undefined);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const generation = useRef(0);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  function save(placed: readonly Part[]) {
    const sequence = ++generation.current;
    setState({ kind: 'saving', message: 'Saving recovery…' });
    // Coalesce queued edits and serialize in-flight writes. Already accepted
    // edits keep their pending write even if the campaign panel unmounts.
    async function write() {
      if (sequence !== generation.current) return;
      try {
        const recoveryId = (id.current ??= crypto.randomUUID());
        await withCustomAttempts((store) => store.writeRecovery(recoveryId, challenge, placed), 'recovery');
        if (mounted.current && sequence === generation.current)
          setState({ kind: 'saved', message: 'Recovery saved on this device.' });
      } catch (error) {
        if (mounted.current && sequence === generation.current) {
          const detail = customErrorText(error);
          setState({ kind: 'failed', message: 'Recovery not saved. ' + detail });
        }
      }
    }
    queue.current = queue.current.then(write);
  }
  return { state, save };
}
