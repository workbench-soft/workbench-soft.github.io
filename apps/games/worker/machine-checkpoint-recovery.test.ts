import { afterEach, describe, expect, it, vi } from 'vitest';
import { publicationRoom } from './machine-run-publication-fixture.ts';
import { restartRun, RUN_ACTOR, runDesign } from './machine-run-control-fixture.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import { CHECKPOINT_RECOVERED, CHECKPOINT_UNSAVED } from './machine-checkpoint-recovery.ts';

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Interrupted checkpoint writes', () => {
  it('pauses and saves the latest position on one bounded retry after a periodic write fails', async () => {
    vi.useFakeTimers();
    const { session, storage, queue, hooks, sent, failures } = await publicationRoom(runDesign, -1);
    await session.transport({ t: 'play' }, hooks, RUN_ACTOR);
    try {
      vi.advanceTimersByTime(800);
      const tick = session.sim.clock.tick;
      const write = vi.spyOn(storage, 'put').mockRejectedValueOnce(Error('Transient failure'));
      hooks.checkpoint?.();
      await queue.run(() => undefined);
      expect(write).toHaveBeenCalledTimes(2);
      expect(failures).toEqual([]);
      expect(session.sim.phase).toBe('paused');
      expect(session.sim.recoveryNotice).toBe(CHECKPOINT_RECOVERED);
      expect(storage.values.get(CHECKPOINT_KEY)).toMatchObject({ tick, controlRev: 2, phase: 'paused' });
      expect(sent.map(({ message }) => message)).toContainEqual(
        expect.objectContaining({ t: 'notice', message: CHECKPOINT_RECOVERED }),
      );
      const restored = await restartRun(storage);
      expect(restored.sim.live).toEqual(session.sim.live);
      expect(restored.sim.clock.timing()).toEqual(session.sim.clock.timing());
    } finally {
      session.sim.stop();
    }
  });

  it('retains the last durable checkpoint and explicitly marks an unsaved pause on repeated failure', async () => {
    vi.useFakeTimers();
    const { session, storage, queue, hooks, failures } = await publicationRoom(runDesign, -1);
    await session.transport({ t: 'play' }, hooks, RUN_ACTOR);
    try {
      const before = structuredClone(storage.values.get(CHECKPOINT_KEY));
      vi.advanceTimersByTime(800);
      storage.fail = true;
      const write = vi.spyOn(storage, 'put');
      hooks.checkpoint?.();
      await queue.run(() => undefined);
      expect(write).toHaveBeenCalledTimes(2);
      expect(failures).toHaveLength(1);
      expect(session.sim.phase).toBe('paused');
      expect(session.sim.recoveryNotice).toBe(CHECKPOINT_UNSAVED);
      expect(storage.values.get(CHECKPOINT_KEY)).toEqual(before);
      storage.fail = false;
      expect(await session.pause()).toBe(true);
      expect(session.sim.recoveryNotice).toBe(CHECKPOINT_RECOVERED);
      const restored = await restartRun(storage);
      expect(restored.sim.live).toEqual(session.sim.live);
      expect(restored.sim.clock.tick).toBe(session.sim.clock.tick);
    } finally {
      session.sim.stop();
    }
  });

  it('retries an explicit or last-participant pause without advancing the stopped simulation', async () => {
    vi.useFakeTimers();
    const { session, storage, hooks } = await publicationRoom(runDesign, -1);
    await session.transport({ t: 'play' }, hooks, RUN_ACTOR);
    try {
      vi.advanceTimersByTime(900);
      const tick = session.sim.clock.tick;
      const write = vi.spyOn(storage, 'put').mockRejectedValueOnce(Error('Transient failure'));
      expect(await session.pause()).toBe(true);
      expect(write).toHaveBeenCalledTimes(2);
      vi.advanceTimersByTime(3000);
      expect(session.sim.clock.tick).toBe(tick);
      const restored = await restartRun(storage);
      expect(restored.sim.clock.tick).toBe(tick);
      expect(restored.sim.phase).toBe('paused');
    } finally {
      session.sim.stop();
    }
  });
});
