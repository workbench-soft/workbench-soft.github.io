import { describe, expect, it } from 'vitest';
import { runRoom, runEnvelope, runHooks, RUN_ACTOR, restartRun } from './machine-run-control-fixture.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { RUN_CONTROLS_KEY } from './machine-run-control-record.ts';

describe('Run control commit failures', () => {
  it('reconstructs the prior physics after a failed Step and permits the exact retry', async () => {
    const { session, storage } = await runRoom();
    await session.runCommand(runEnvelope(session), RUN_ACTOR, runHooks);
    const before = structuredClone(session.sim.live),
      timing = session.sim.clock.timing();
    const command = runEnvelope(session),
      revision = session.controls.revision;
    storage.fail = true;
    await expect(session.runCommand(command, RUN_ACTOR, runHooks)).rejects.toThrow('Storage unavailable');
    expect(session.sim.live).toEqual(before);
    expect(session.sim.clock.tick).toBe(1);
    expect(session.sim.clock.timing()).toEqual(timing);
    expect(session.controls.revision).toBe(revision);
    storage.fail = false;
    const recovered = await restartRun(storage);
    expect(recovered.sim.live).toEqual(before);
    expect(await recovered.runCommand(command, RUN_ACTOR, runHooks)).toMatchObject({ t: 'run-ack', tick: 2 });
  });
  it('keeps a speed change uncommitted and restores the previous speed on storage failure', async () => {
    const { session, storage } = await runRoom();
    const command = runEnvelope(session, { t: 'speed', speed: 2 });
    storage.fail = true;
    await expect(session.runCommand(command, RUN_ACTOR, runHooks)).rejects.toThrow('Storage unavailable');
    expect(session.sim.clock.speed).toBe(1);
    expect(session.controls.revision).toBe(0);
    expect(storage.values.get(RUN_CONTROLS_KEY)).toMatchObject({ speed: 1, receipts: [] });
    storage.fail = false;
    expect(await session.runCommand(command, RUN_ACTOR, runHooks)).toMatchObject({ t: 'run-ack', controlRev: 1 });
  });
  it('serializes authoritative reads and competing commands behind the pending durable commit', async () => {
    const { session, storage } = await runRoom();
    let release!: () => void;
    const started = new Promise<void>((resolve) => {
      storage.started = resolve;
    });
    storage.pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const queue = new RoomQueue(),
      command = runEnvelope(session);
    const write = queue.run(() => session.runCommand(command, RUN_ACTOR, runHooks));
    await started;
    let read = false;
    const state = queue.run(() => {
      read = true;
      return session.sim.clock.tick;
    });
    await Promise.resolve();
    expect(read).toBe(false);
    expect(session.controls.revision).toBe(0);
    release();
    expect(await write).toMatchObject({ t: 'run-ack', tick: 1 });
    expect(await state).toBe(1);
  });
});
