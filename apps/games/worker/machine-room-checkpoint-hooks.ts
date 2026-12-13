import type { MachineRoomSession } from './machine-room-session.ts';
import type { MachinePeers } from './machine-peers.ts';
import type { RoomQueue } from './machine-room-queue.ts';
import type { RunHooks } from './machine-run-hooks.ts';
import type { MachineInspection } from './machine-inspection-session.ts';
import { hasActivePlayers } from './machine-player-presence.ts';
import { recoverPausedCheckpoint } from './machine-checkpoint-recovery.ts';
import { serverNotice } from './machine-run-notices.ts';
import { roomCheckpointBudget } from './machine-checkpoint-budget.ts';
import { stampFrameRound } from './machine-frame-round.ts';

export function checkpointHooks(
  session: MachineRoomSession,
  peers: MachinePeers,
  queue: RoomQueue,
  changed: () => void,
  failed: () => void,
  inspection?: MachineInspection,
): RunHooks {
  let pending = false;
  function save(periodic: boolean) {
    if (periodic && pending) return false;
    if (periodic && !roomCheckpointBudget(session).take(Date.now())) return false;
    if (periodic) pending = true;
    const runId = session.sim.clock.runId;
    void queue.run(async () => {
      try {
        if (session.sim.clock.runId !== runId || session.sim.won) return;
        if (periodic && !session.sim.running) return;
        if (periodic) await session.checkpoint();
        else await session.transition();
        if (!periodic) changed();
      } catch {
        if (await recoverPausedCheckpoint(session)) {
          peers.broadcast(serverNotice('checkpointRecovered'));
          changed();
        } else failed();
      } finally {
        if (periodic) pending = false;
      }
    });
    return true;
  }

  return {
    hasPeers: () => hasActivePlayers(peers),
    ...(inspection
      ? {
          observed: (force = false) => inspection.capture(session, peers, force),
          frameBudget: () => inspection.frameBudget,
        }
      : {}),
    broadcast: (value) => peers.broadcast(stampFrameRound(value, session.rounds.current)),
    changed: () => save(false),
    checkpoint: () => save(true),
    victory: () => {
      const runId = session.sim.clock.runId;
      void queue.run(async () => {
        if (session.sim.clock.runId !== runId || !session.sim.won) return;
        try {
          await session.victory();
          changed();
        } catch {
          failed();
        }
      });
    },
  };
}
