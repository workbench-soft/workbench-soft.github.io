import { afterEach, describe, expect, it, vi } from 'vitest';
import { runRoom, runEnvelope, runHooks, RUN_ACTOR, restartRun } from './machine-run-control-fixture.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import { RUN_CONTROLS_KEY } from './machine-run-control-record.ts';
import { decodeSavedRun } from '../src/shared/machine-run-checkpoint.ts';
import { restoreSavedRun } from '../src/shared/machine-run-restore.ts';

const finish = { parts: [{ id: 'challenge-ball', kind: 'ball' as const, x: 650, y: 400, a: 0 }], links: [] };
afterEach(() => vi.useRealTimers());
describe('Winning Step persistence', () => {
  it('commits the winning pose/tick, result revision and original receipt in one write', async () => {
    const { session, storage } = await runRoom(finish, 0);
    const command = runEnvelope(session),
      ack = await session.runCommand(command, RUN_ACTOR, runHooks);
    expect(ack).toMatchObject({ t: 'run-ack', rev: 6, controlRev: 1, tick: 1 });
    expect(session.record.won).toBe(true);
    expect(storage.last[CHECKPOINT_KEY]).toMatchObject({ schemaVersion: 2, phase: 'victory', tick: 1, revision: 6 });
    expect(storage.last[RUN_CONTROLS_KEY]).toMatchObject({ receipts: [{ rev: 6, controlRev: 1 }] });
    expect(storage.last['room-v1']).toMatchObject({ won: true, rev: 6 });
    const recovered = await restartRun(storage);
    expect(recovered.sim.phase).toBe('victory');
    expect(recovered.sim.clock.tick).toBe(1);
    expect(recovered.sim.live).toEqual(session.sim.live);
    expect(await recovered.runCommand(command, RUN_ACTOR, runHooks)).toEqual(ack);
    expect(await recovered.runCommand(runEnvelope(recovered), RUN_ACTOR, runHooks)).toMatchObject({
      reason: 'invalid',
    });
  });
  it('publishes no winning result when storage fails and verifies the exact final tick on reconstruction', async () => {
    const { session, storage } = await runRoom(finish, 0);
    const command = runEnvelope(session);
    storage.fail = true;
    await expect(session.runCommand(command, RUN_ACTOR, runHooks)).rejects.toThrow('Storage unavailable');
    expect(session.record.won).toBe(false);
    expect(session.sim.phase).toBe('edit');
    expect(session.sim.clock.tick).toBe(0);
    storage.fail = false;
    await session.runCommand(command, RUN_ACTOR, runHooks);
    const saved = decodeSavedRun(storage.values.get(CHECKPOINT_KEY))!;
    expect(saved.schemaVersion).toBe(2);
    if (saved.schemaVersion !== 2) throw Error('Expected v2 checkpoint');
    await expect(
      restoreSavedRun({ ...saved, tick: 2, timing: { ...saved.timing, demandUnits: 8_000_000 } }, session.record),
    ).rejects.toThrow('earlier victory');
    await expect(restoreSavedRun({ ...saved, phase: 'paused' }, session.record)).rejects.toThrow('result mismatch');
  });
  it('keeps an automatic victory failure replayable for a subsequent exact Step', async () => {
    vi.useFakeTimers();
    const { session, storage } = await runRoom(finish, 0);
    await session.transport({ t: 'play' }, runHooks, RUN_ACTOR);
    vi.advanceTimersByTime(70);
    expect(session.sim.won).toBe(true);
    storage.fail = true;
    await expect(session.victory()).rejects.toThrow('Storage unavailable');
    expect(session.sim.phase).toBe('paused');
    expect(session.sim.clock.tick).toBe(0);
    storage.fail = false;
    expect(await session.runCommand(runEnvelope(session), RUN_ACTOR, runHooks)).toMatchObject({
      t: 'run-ack',
      tick: 1,
    });
    expect(session.record.won).toBe(true);
  });
});
