import { mechanicalRunIssue } from '../src/shared/machine-run-validation.ts';
import { seed } from '../src/shared/machine.ts';
import { isLevel, levelBlueprint } from '../src/shared/machine-levels.ts';
import type { Command } from '../src/shared/machine-commands.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { RunHooks } from './machine-run-hooks.ts';
import { generatedAdmissionIssue } from './machine-generated-admission.ts';
import { CHECKPOINT_RECOVERED } from './machine-checkpoint-recovery.ts';

export async function transportRoom(
  session: MachineRoomSession,
  msg: Command,
  hooks: RunHooks,
  reset: (next: RoomRecord) => Promise<void>,
  actor?: string,
  admit = generatedAdmissionIssue,
): Promise<boolean> {
  const { record, sim } = session;
  if (msg.t === 'level' && isLevel(msg.level)) {
    const level = msg.level;
    const admissionIssue = await admit(level);
    if (admissionIssue) {
      hooks.broadcast({ t: 'notice', message: admissionIssue });
      return true;
    }
    const design = level === -1 ? seed() : levelBlueprint(level);
    await reset({ ...record, level, design, rev: record.rev + 1, won: false });
  } else if (msg.t === 'reset') {
    await reset({ ...record, rev: record.rev + 1, won: false });
  } else if (msg.t === 'pause') {
    if (await session.pause()) hooks.broadcast({ t: 'notice', message: CHECKPOINT_RECOVERED });
  } else if (msg.t === 'play') {
    const issue = mechanicalRunIssue(record.design, record.level);
    if (issue) {
      hooks.broadcast({ t: 'notice', message: issue });
      return true;
    }
    if (record.won) await reset({ ...record, rev: record.rev + 1, won: false });
    if (!hooks.hasPeers() || sim.running || sim.won || sim.clock.expired) return true;
    const initial = !sim.clock.runId;
    const timing = sim.clock.timing();
    sim.clock.prepare();
    try {
      await session.transition(actor);
    } catch (error) {
      if (initial) sim.clock.restore(undefined, 0, 0, timing);
      throw error;
    }
    if (hooks.hasPeers()) sim.play(session.record.design, session.record.level, hooks);
  } else return false;
  return true;
}
