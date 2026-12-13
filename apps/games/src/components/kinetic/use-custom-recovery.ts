import { useEffect, useRef, useState } from 'preact/hooks';
import type { Part } from '../../shared/machine.ts';
import type { ReferenceWire } from '../../shared/machine-puzzle-builder.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { withCustomAttempts } from '../../kinetic/custom-attempt-storage.ts';
import { customErrorText } from '../../kinetic/custom-error-copy.ts';
import { customRunCopy } from '../../kinetic/custom-run-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type RecoveryState = { kind: 'idle' | 'saving' | 'saved' | 'failed'; message: string };

export function useCustomRecovery(challenge: PlayerChallenge) {
  const t = customRunCopy();
  const [state, setState] = useState<RecoveryState>({ kind: 'idle', message: t.autoSave });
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

  function save(placed: readonly Part[], wires: readonly ReferenceWire[] = []) {
    const sequence = ++generation.current;
    setState({ kind: 'saving', message: t.savingRecovery });
    // Coalesce queued edits and serialize in-flight writes. Already accepted
    // edits keep their pending write even if the campaign panel unmounts.
    async function write() {
      if (sequence !== generation.current) return;
      try {
        const recoveryId = (id.current ??= crypto.randomUUID());
        await withCustomAttempts((store) => store.writeRecovery(recoveryId, challenge, placed, wires), 'recovery');
        if (mounted.current && sequence === generation.current) setState({ kind: 'saved', message: t.recoverySaved });
      } catch (error) {
        if (mounted.current && sequence === generation.current) {
          setState({ kind: 'failed', message: fill(t.notSaved, { detail: customErrorText(error) }) });
        }
      }
    }
    queue.current = queue.current.then(write);
  }
  return { state, save };
}
