import { afterEach, describe, expect, it, vi } from 'vitest';
import { RUN_ACTOR, restartRun, runDesign, runEnvelope } from './machine-run-control-fixture.ts';
import { publicationRoom } from './machine-run-publication-fixture.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import { decodeSavedRun } from '../src/shared/machine-run-checkpoint.ts';
import { replayRun } from '../src/shared/machine-replay.ts';

afterEach(() => vi.useRealTimers());

describe('Accelerated room checkpoint recovery', () => {
  it('persists a running 2x checkpoint before four active seconds and restores exactly at its tick', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const { session, storage, queue, hooks } = await publicationRoom(runDesign, -1);
    await session.runCommand(runEnvelope(session, { t: 'speed', speed: 2 }), RUN_ACTOR, hooks);
    await session.transport({ t: 'play' }, hooks, RUN_ACTOR);
    try {
      // Twice normal simulation speed reaches 240 ticks in roughly two seconds.
      vi.advanceTimersByTime(2300);
      await queue.run(() => undefined);
      const saved = decodeSavedRun(storage.values.get(CHECKPOINT_KEY));
      if (!saved || saved.schemaVersion !== 2) throw Error('Missing accelerated checkpoint');
      expect(saved.tick).toBeGreaterThanOrEqual(240);
      expect(saved.elapsedMs).toBeLessThan(4000);
      expect(saved.timing.speed).toBe(2);
      session.sim.stop();

      const restored = await restartRun(storage);
      expect(restored.sim.phase).toBe('paused');
      expect(restored.sim.clock.tick).toBe(saved.tick);
      expect(restored.sim.clock.timing()).toEqual(saved.timing);
      expect(restored.sim.live).toEqual(replayRun(session.record.design, -1, saved.tick));
      vi.advanceTimersByTime(10000);
      expect(restored.sim.clock.tick).toBe(saved.tick);
      expect(restored.sim.clock.timing()).toEqual(saved.timing);
    } finally {
      session.sim.stop();
    }
  });
});
