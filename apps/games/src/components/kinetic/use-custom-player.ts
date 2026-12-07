import { useEffect, useRef, useState } from 'preact/hooks';
import type { Part } from '../../shared/machine.ts';
import { playerDesign } from '../../shared/machine-custom-player-attempt.ts';
import { createPlayerAttempt } from '../../shared/machine-custom-attempt-record.ts';
import { runCustomMissionWorker } from '../../kinetic/custom-mission-worker-client.ts';
import { nearbySearchMessage } from '../../kinetic/custom-mission-search-message.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { useCustomRecovery } from './use-custom-recovery.ts';

export function useCustomPlayer(challenge: PlayerChallenge, initial: Part[] = []) {
  const [placed, setPlaced] = useState<Part[]>(initial);
  const recovery = useCustomRecovery(challenge);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | undefined>(undefined);
  useEffect(() => () => pending.current?.abort(), []);
  function change(next: Part[]) {
    if (pending.current) return false;
    try {
      playerDesign(challenge, next);
      setPlaced(next);
      recovery.save(next);
      setMessage('');
      return true;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to edit attempt.');
      return false;
    }
  }
  function place(part: Omit<Part, 'id'>, id?: string) {
    const used = new Set(placed.map((p) => p.id));
    let serial = 0;
    while (used.has('player-' + serial)) serial++;
    const value = { ...part, id: id ?? 'player-' + serial };
    const next = id ? placed.map((p) => (p.id === id ? value : p)) : [...placed, value];
    return change(next);
  }
  async function run(search = false) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setMessage(search ? 'Checking nearby support positions…' : 'Simulating your construction…');
    try {
      const attempt = createPlayerAttempt(challenge, placed);
      if (search) {
        const result = await nearbySearchMessage(attempt, controller.signal);
        if (!controller.signal.aborted) setMessage(result);
        return;
      }
      const result = await runCustomMissionWorker({ kind: 'attempt', attempt }, controller.signal);
      if (!controller.signal.aborted)
        setMessage(
          result.kind === 'solved'
            ? 'Solved locally in ' + result.ticks + ' ticks!'
            : result.kind === 'trivial'
              ? 'Invalid challenge: the starting scene already wins.'
              : 'Goal not reached. Adjust your construction and try again.',
        );
    } catch (error) {
      if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : 'Simulation failed.');
    } finally {
      if (pending.current === controller) {
        pending.current = undefined;
        setBusy(false);
      }
    }
  }
  function cancel() {
    pending.current?.abort();
    pending.current = undefined;
    setBusy(false);
    setMessage('Simulation cancelled. Your construction is unchanged.');
  }
  return { placed, message, busy, place, change, run, cancel, recovery };
}
