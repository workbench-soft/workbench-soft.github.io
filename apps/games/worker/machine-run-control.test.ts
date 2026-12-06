import { describe, expect, it } from 'vitest';
import { runRoom, runEnvelope, runHooks, RUN_ACTOR, RUN_PEER, restartRun } from './machine-run-control-fixture.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import { RUN_CONTROLS_KEY } from './machine-run-control-record.ts';
import { HISTORY_KEY } from './machine-history-record.ts';

describe('Durable Step and speed transactions', () => {
  it('commits exactly one fixed tick with checkpoint and receipt without changing design or Undo', async () => {
    const { session, storage } = await runRoom();
    const before = structuredClone(session.record),
      history = storage.values.get(HISTORY_KEY);
    const command = runEnvelope(session),
      result = await session.runCommand(command, RUN_ACTOR, runHooks);
    expect(result).toMatchObject({ t: 'run-ack', rev: before.rev, controlRev: 1, tick: 1 });
    expect(session.sim.phase).toBe('paused');
    expect(session.sim.live[0].y).toBeGreaterThan(before.design.parts[0].y);
    expect(session.sim.clock.elapsedMs).toBe(0);
    expect(session.record).toEqual(before);
    expect(storage.values.get(HISTORY_KEY)).toEqual(history);
    expect(storage.last[CHECKPOINT_KEY]).toMatchObject({ schemaVersion: 2, tick: 1, controlRev: 1 });
    expect(storage.last[RUN_CONTROLS_KEY]).toMatchObject({
      controlRev: 1,
      receipts: [{ commandId: command.commandId }],
    });
    const recovered = await restartRun(storage);
    expect(recovered.sim.live).toEqual(session.sim.live);
    expect(recovered.sim.clock.timing()).toEqual(session.sim.clock.timing());
    const writes = storage.writes;
    expect(await recovered.runCommand(command, RUN_ACTOR, runHooks)).toEqual(result);
    expect(storage.writes).toBe(writes);
  });
  it('persists a selected speed before Run and scopes retained command IDs by actor', async () => {
    const { session, storage } = await runRoom();
    const command = runEnvelope(session, { t: 'speed', speed: 0.25 });
    const ack = await session.runCommand(command, RUN_ACTOR, runHooks);
    expect(ack).toMatchObject({ t: 'run-ack', tick: 0, controlRev: 1 });
    expect(session.sim.phase).toBe('edit');
    expect(storage.values.get(CHECKPOINT_KEY)).toBeNull();
    const recovered = await restartRun(storage);
    expect(recovered.sim.clock.speed).toBe(0.25);
    expect(await recovered.runCommand(command, RUN_ACTOR, runHooks)).toEqual(ack);
    expect(await recovered.runCommand({ ...command, op: { t: 'speed', speed: 2 } }, RUN_ACTOR, runHooks)).toMatchObject(
      { reason: 'id-reused' },
    );
    const peer = runEnvelope(recovered, { t: 'speed', speed: 2 }, command.commandId);
    expect(await recovered.runCommand(peer, RUN_PEER, runHooks)).toMatchObject({ t: 'run-ack', controlRev: 2 });
  });
  it('returns original receipts before phase, run or mission checks after Reset and replacement', async () => {
    const { session, storage } = await runRoom();
    const command = runEnvelope(session),
      ack = await session.runCommand(command, RUN_ACTOR, runHooks);
    await session.transport({ t: 'reset' }, runHooks);
    await session.transport({ t: 'level', level: 0 }, runHooks);
    const before = structuredClone(session.record),
      writes = storage.writes;
    expect(await session.runCommand(command, RUN_ACTOR, runHooks)).toEqual(ack);
    expect(session.record).toEqual(before);
    expect(session.sim.clock.tick).toBe(0);
    expect(session.sim.clock.speed).toBe(1);
    expect(storage.writes).toBe(writes);
  });
});
