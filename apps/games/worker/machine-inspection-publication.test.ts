import { afterEach, describe, expect, it, vi } from 'vitest';
import { inspectionRoom } from './machine-inspection-fixture.ts';
import { publicationGate } from './machine-run-publication-fixture.ts';
import { replayFinish } from '../src/shared/machine-replay-fixture.ts';

afterEach(() => vi.useRealTimers());
describe('committed-only inspection publication', () => {
  it.each([false, true])(
    'retains the captured committed observation while a later Step awaits storage (failure=%s)',
    async (fail) => {
      vi.useFakeTimers();
      const r = await inspectionRoom();
      await r.subscribe();
      await r.step();
      const committedVelocity = r.session.sim.live[0].vy;
      const write = publicationGate(),
        started = publicationGate();
      r.storage.pending = write.promise;
      r.storage.started = () => started.resolve();
      r.storage.fail = fail;
      const pending = r.step().then(
        () => undefined,
        (error: unknown) => error,
      );
      await started.promise;
      expect(r.session.sim.clock.tick).toBe(2);
      expect(r.session.controls.revision).toBe(1);
      expect(r.session.sim.live[0].vy).not.toBe(committedVelocity);
      await vi.advanceTimersByTimeAsync(250);
      expect(r.frames(r.viewer)).toHaveLength(2);
      expect(r.frames(r.viewer)[1]).toMatchObject({
        runControl: { tick: 1, controlRev: 1 },
        observation: { vy: committedVelocity },
      });
      write.resolve();
      const error = await pending;
      expect(error instanceof Error).toBe(fail);
      await vi.advanceTimersByTimeAsync(250);
      expect(r.frames(r.viewer).at(-1)?.runControl.tick).toBe(fail ? 1 : 2);
      expect(r.frames(r.viewer).some((frame) => frame.runControl.tick === 2)).toBe(!fail);
      r.inspection.remove(r.viewer);
      r.session.sim.stop();
    },
  );
  it.each([false, true])('publishes a winning Step only after durable victory commit (failure=%s)', async (fail) => {
    vi.useFakeTimers();
    const r = await inspectionRoom(replayFinish, 0);
    await r.subscribe(r.viewer, 'challenge-ball');
    const write = publicationGate(),
      started = publicationGate();
    r.storage.pending = write.promise;
    r.storage.started = () => started.resolve();
    r.storage.fail = fail;
    const pending = r.step().then(
      () => undefined,
      (error: unknown) => error,
    );
    await started.promise;
    expect(r.session.sim.won).toBe(true);
    expect(r.session.record.won).toBe(false);
    r.inspection.capture(r.session, r.peers, true);
    await vi.advanceTimersByTimeAsync(250);
    expect(r.frames(r.viewer)).toHaveLength(1);
    write.resolve();
    expect((await pending) instanceof Error).toBe(fail);
    expect(r.frames(r.viewer).at(-1)?.runControl.tick).toBe(fail ? 0 : 1);
    expect(r.frames(r.viewer).some((frame) => frame.runControl.phase === 'victory')).toBe(!fail);
    r.inspection.remove(r.viewer);
    r.session.sim.stop();
  });
});
