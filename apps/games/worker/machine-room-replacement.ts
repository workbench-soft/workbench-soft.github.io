import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import { transportFingerprint, type TransportCommand } from '../src/shared/machine-transport-command.ts';
import type { RunAck, RunReject } from '../src/shared/machine-run-control-command.ts';
import { isLevel, levelBlueprint } from '../src/shared/machine-levels.ts';
import { seed } from '../src/shared/machine.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import { generatedAdmissionIssue } from './machine-generated-admission.ts';
import { uncommittedVictory } from './machine-run-control-view.ts';
import { CHECKPOINT_UNSAVED } from './machine-checkpoint-recovery.ts';
import { changeRunPhase } from './machine-room-phase-transport.ts';
import type { RunHooks } from './machine-run-hooks.ts';

export async function replaceRoom(
  session: MachineRoomSession,
  command: TransportCommand,
  actor: string | undefined,
  admit = generatedAdmissionIssue,
  hooks?: RunHooks,
): Promise<RunAck | RunReject> {
  const { controls, sim } = session;
  const reject = (reason: RunReject['reason']): RunReject => ({
    t: 'run-reject',
    commandId: command.commandId,
    rev: session.record.rev,
    controlRev: controls.revision,
    reason,
  });
  if (!isCommandId(actor)) return reject('invalid');
  const fingerprint = await transportFingerprint(command);
  const prior = controls.match(actor, command.commandId);
  if (prior) {
    if (prior.fingerprint !== fingerprint) return reject('id-reused');
    const { commandId, rev, controlRev, runId, tick } = prior;
    return { t: 'run-ack', commandId, rev, controlRev, ...(runId ? { runId } : {}), tick };
  }
  if (!controls.available) return reject('unavailable');
  const record = session.record;
  if (
    command.expectedRev !== record.rev ||
    command.expectedControlRev !== controls.revision ||
    command.runId !== sim.clock.runId
  )
    return reject('conflict');
  const op = command.op;
  if (uncommittedVictory(session)) return reject('conflict');
  if (op.t === 'play' || op.t === 'pause') return changeRunPhase(session, command, actor, fingerprint, reject, hooks);
  if (op.t === 'level' && (!isLevel(op.level) || (await admit(op.level)))) return reject('invalid');
  // Physics may finish while asynchronous verification is pending. Let its
  // already queued victory commit settle rather than overwrite that result.
  if (uncommittedVictory(session)) return reject('conflict');
  const next = {
    ...record,
    level: op.t === 'level' ? op.level : record.level,
    design: op.t === 'level' ? (op.level === -1 ? seed() : levelBlueprint(op.level)) : record.design,
    rev: record.rev + 1,
    won: false,
  };
  const receipt = {
    actorId: actor,
    fingerprint,
    commandId: command.commandId,
    rev: next.rev,
    controlRev: controls.revision + 1,
    tick: 0,
  };
  const running = sim.running;
  try {
    await session.resetTo(next, undefined, op, undefined, receipt);
  } catch (error) {
    if (running) sim.recoveryNotice = CHECKPOINT_UNSAVED;
    throw error;
  }
  return { t: 'run-ack', commandId: receipt.commandId, rev: receipt.rev, controlRev: receipt.controlRev, tick: 0 };
}
