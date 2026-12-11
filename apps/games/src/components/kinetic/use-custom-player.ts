import { useEffect, useRef, useState } from 'preact/hooks';
import type { Part } from '../../shared/machine.ts';
import type { ReferenceWire } from '../../shared/machine-puzzle-builder.ts';
import { playerDesign } from '../../shared/machine-custom-player-attempt.ts';
import { createPlayerAttempt } from '../../shared/machine-custom-attempt-record.ts';
import { runCustomMissionWorker } from '../../kinetic/custom-mission-worker-client.ts';
import { nearbySearchMessage } from '../../kinetic/custom-mission-search-message.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { useCustomRecovery } from './use-custom-recovery.ts';
import { customErrorText } from '../../kinetic/custom-error-copy.ts';
import { customRunCopy } from '../../kinetic/custom-run-copy.ts';
import { countText } from '../../kinetic/i18n/count-text.ts';

// Removing a part removes its connections.
const keptWires = (challenge: PlayerChallenge, placed: readonly Part[], wires: readonly ReferenceWire[]) => {
  const ids = new Set([...challenge.level.parts, ...placed].map((part) => part.id));
  return wires.filter((wire) => ids.has(wire[0]) && ids.has(wire[1]));
};

export function useCustomPlayer(challenge: PlayerChallenge, initial: Part[] = [], initialWires: ReferenceWire[] = []) {
  const [placed, setPlaced] = useState<Part[]>(initial);
  const [wires, setWires] = useState<ReferenceWire[]>(initialWires);
  const recovery = useCustomRecovery(challenge);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | undefined>(undefined);
  useEffect(() => () => pending.current?.abort(), []);
  function change(next: Part[], nextWires = keptWires(challenge, next, wires)) {
    if (pending.current) return false;
    try {
      playerDesign(challenge, next, nextWires);
      setPlaced(next);
      setWires(nextWires);
      recovery.save(next, nextWires);
      setMessage('');
      return true;
    } catch (error) {
      setMessage(customErrorText(error));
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
    const t = customRunCopy();
    setMessage(search ? t.checking : t.simulating);
    try {
      const attempt = createPlayerAttempt(challenge, placed, wires);
      if (search) {
        const result = await nearbySearchMessage(attempt, controller.signal);
        if (!controller.signal.aborted) setMessage(result);
        return;
      }
      const result = await runCustomMissionWorker({ kind: 'attempt', attempt }, controller.signal);
      if (!controller.signal.aborted)
        setMessage(
          result.kind === 'solved'
            ? countText(t.lang, t.solved, result.ticks)
            : result.kind === 'trivial'
              ? t.trivial
              : t.missed,
        );
    } catch (error) {
      if (!controller.signal.aborted) setMessage(customErrorText(error));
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
    setMessage(customRunCopy().cancelled);
  }
  const connect = (next: ReferenceWire[]) => change(placed, next);
  return { placed, wires, message, busy, place, change, connect, run, cancel, recovery };
}
