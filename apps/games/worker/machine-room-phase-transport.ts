import type { TransportCommand } from '../src/shared/machine-transport-command.ts';
import type { RunAck, RunReject } from '../src/shared/machine-run-control-command.ts';
import { mechanicalRunIssue } from '../src/shared/machine-run-validation.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { RunHooks } from './machine-run-hooks.ts';
import type { RunReceipt } from './machine-run-control-record.ts';
import { CHECKPOINT_RECOVERED, CHECKPOINT_UNSAVED } from './machine-checkpoint-recovery.ts';

type Reject = (reason: RunReject['reason']) => RunReject;

export async function changeRunPhase(
  session: MachineRoomSession,
  command: TransportCommand,
  actor: string,
  fingerprint: string,
  reject: Reject,
  hooks?: RunHooks,
): Promise<RunAck | RunReject> {
  const { record, sim, controls } = session;
  const op = command.op;
  const receipt = (runId: string, tick: number, rev = record.rev): RunReceipt => ({
    actorId: actor,
    fingerprint,
    commandId: command.commandId,
    rev,
    controlRev: controls.revision + 1,
    runId,
    tick,
  });
  let saved: RunReceipt;
  if (op.t === 'pause') {
    if (record.won || sim.won || !sim.clock.runId) return reject('invalid');
    sim.stop();
    saved = receipt(sim.clock.runId!, sim.clock.tick);
    try {
      await session.transition(actor, undefined, saved);
    } catch {
      try {
        await session.transition(actor, undefined, saved);
        sim.recoveryNotice = CHECKPOINT_RECOVERED;
      } catch (error) {
        sim.recoveryNotice = CHECKPOINT_UNSAVED;
        throw error;
      }
    }
    if (sim.recoveryNotice === CHECKPOINT_UNSAVED) sim.recoveryNotice = CHECKPOINT_RECOVERED;
  } else if (op.t === 'play') {
    if (op.restart !== record.won) return reject('conflict');
    if (!hooks?.hasPeers() || sim.running || (!record.won && (sim.won || sim.clock.expired)))
      return reject('invalid');
    const issue = mechanicalRunIssue(record.design, record.level);
    if (issue) {
      hooks.broadcast({ t: 'notice', message: issue });
      return reject('invalid');
    }
    if (record.won) {
      saved = receipt(crypto.randomUUID(), 0, record.rev + 1);
      await session.resetTo({ ...record, rev: saved.rev, won: false }, undefined, op, actor, saved);
    } else {
      const initial = !sim.clock.runId;
      const timing = sim.clock.timing();
      sim.clock.prepare();
      saved = receipt(sim.clock.runId!, sim.clock.tick);
      try {
        await session.transition(actor, undefined, saved);
      } catch (error) {
        if (initial) sim.clock.restore(undefined, 0, 0, timing);
        throw error;
      }
    }
    sim.recoveryNotice = undefined;
    if (hooks.hasPeers()) sim.play(session.record.design, session.record.level, hooks);
  } else return reject('invalid');
  const { commandId, rev, controlRev, runId, tick } = saved;
  return { t: 'run-ack', commandId, rev, controlRev, runId, tick };
}
