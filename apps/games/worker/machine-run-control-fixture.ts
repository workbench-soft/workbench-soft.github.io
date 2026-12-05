import type { Blueprint } from '../src/shared/machine.ts';
import type { RunCommand, RunOperation } from '../src/shared/machine-run-control-command.ts';
import { MachineRoomSession } from './machine-room-session.ts';
import { TranslationStorage } from './machine-translate-fixture.ts';
import { roomWrites } from './machine-room-storage.ts';
export { HISTORY_ACTOR as RUN_ACTOR, HISTORY_PEER as RUN_PEER, historyId as runId } from './machine-history-fixture.ts';
export const runHooks = {
  hasPeers: () => true,
  broadcast: (_value: unknown) => {},
  changed: () => {},
  victory: () => {},
};
export const runDesign: Blueprint = { parts: [{ id: 'ball', kind: 'ball', x: 300, y: 100, a: 0 }], links: [] };

export async function runRoom(design = runDesign, level = -1) {
  const storage = new TranslationStorage();
  const record = { schemaVersion: 1 as const, design, level, rev: 5, won: false };
  for (const [key, value] of Object.entries(roomWrites(record))) storage.values.set(key, structuredClone(value));
  const session = new MachineRoomSession(storage);
  await session.load();
  return { session, storage };
}
export function runEnvelope(
  session: MachineRoomSession,
  op?: RunOperation,
  commandId: string = crypto.randomUUID(),
): RunCommand {
  return {
    t: 'run-command',
    v: 1,
    commandId,
    expectedRev: session.record.rev,
    expectedControlRev: session.controls.revision,
    runId: session.sim.clock.runId ?? null,
    op: op ?? { t: 'step', expectedTick: session.sim.clock.tick },
  };
}
export async function restartRun(storage: TranslationStorage) {
  const session = new MachineRoomSession(storage);
  await session.load();
  return session;
}
