import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import { runFingerprint } from '../src/shared/machine-run-control-envelope.ts';
import type { RunCommand, RunAck, RunReject } from '../src/shared/machine-run-control-command.ts';
import { advanceRun, createRun } from '../src/shared/machine-run-lifecycle.ts';
import { spaceOf } from '../src/shared/machine-space.ts';
import { prepareSpace } from '../src/shared/spatial/rapier-load.ts';
import { replayRun } from '../src/shared/machine-replay.ts';
import { mechanicalRunIssue } from '../src/shared/machine-run-validation.ts';
import { restoreSwitchEvents, runSwitchEvents } from './machine-switch-journal.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { RunHooks } from './machine-run-hooks.ts';

export async function versionedRunControl(
  session: MachineRoomSession,
  command: RunCommand,
  actor: string | undefined,
  hooks: RunHooks,
): Promise<RunAck | RunReject> {
  const { sim, controls } = session;
  const reject = (reason: RunReject['reason']): RunReject => ({
    t: 'run-reject',
    commandId: command.commandId,
    rev: session.record.rev,
    controlRev: controls.revision,
    reason,
  });
  if (!isCommandId(actor)) return reject('invalid');
  const fingerprint = await runFingerprint(command);
  const prior = controls.match(actor, command.commandId);
  if (prior) {
    if (prior.fingerprint !== fingerprint) return reject('id-reused');
    const { commandId, rev, controlRev, runId, tick } = prior;
    return { t: 'run-ack', commandId, rev, controlRev, ...(runId ? { runId } : {}), tick };
  }
  if (!controls.available) return reject('unavailable');
  if (
    command.expectedRev !== session.record.rev ||
    command.expectedControlRev !== controls.revision ||
    command.runId !== (sim.clock.runId ?? null)
  )
    return reject('conflict');
  const step = command.op.t === 'step';
  if (sim.won || sim.clock.expired || (step && sim.running)) return reject('invalid');
  if (step && command.op.t === 'step' && command.op.expectedTick !== sim.clock.tick) return reject('conflict');
  if (step && !sim.clock.runId && mechanicalRunIssue(session.record.design, session.record.level))
    return reject('invalid');
  const resume = sim.running;
  sim.stop();
  const before = {
    runId: sim.clock.runId,
    tick: sim.clock.tick,
    elapsedMs: sim.clock.elapsedMs,
    timing: sim.clock.timing(),
    events: [...runSwitchEvents(sim.live)],
  };
  if (sim.clock.expired) {
    await session.transition();
    return reject('invalid');
  }
  let committed = false;
  try {
    if (command.op.t === 'speed') sim.clock.speed = command.op.speed;
    else {
      if (!sim.clock.manualStep()) return reject('invalid');
      if (spaceOf(session.record.design) === 'spatial') await prepareSpace(session.record.design);
      sim.won = advanceRun(sim.live, session.record.design, session.record.level);
    }
    const receipt = {
      actorId: actor,
      fingerprint,
      commandId: command.commandId,
      rev: session.record.rev + (sim.won ? 1 : 0),
      controlRev: controls.revision + 1,
      ...(sim.clock.runId ? { runId: sim.clock.runId } : {}),
      tick: sim.clock.tick,
    };
    if (sim.won) await session.victory(receipt, actor);
    else await session.transition(actor, undefined, receipt);
    committed = true;
    if (resume && hooks.hasPeers() && !sim.won && !sim.clock.expired)
      sim.play(session.record.design, session.record.level, hooks);
    return {
      t: 'run-ack',
      commandId: receipt.commandId,
      rev: receipt.rev,
      controlRev: receipt.controlRev,
      ...(receipt.runId ? { runId: receipt.runId } : {}),
      tick: receipt.tick,
    };
  } catch (error) {
    if (committed) throw error;
    sim.live = before.runId
      ? replayRun(session.record.design, session.record.level, before.tick, before.events)
      : createRun(session.record.design);
    sim.clock.restore(before.runId, before.tick, before.elapsedMs, before.timing);
    sim.won = false;
    restoreSwitchEvents(sim.live, before.events);
    throw error;
  }
}
