import { MachineRoom as LiveRoom } from './machine-room.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import { decodeSavedRun } from '../src/shared/machine-run-checkpoint.ts';
import { activeSignals } from '../src/shared/machine-signals.ts';
import { completedGoals } from '../src/shared/machine-objectives.ts';
import type { RoomStorage } from './machine-room-storage.ts';

// Isolated CI entrypoint: never imported by the production Worker.
export { default, RoomObject, MachineProfile } from './index.ts';

function measureStorage(storage: RoomStorage) {
  const metrics = { batches: 0, keys: 0, jsonBytes: 0, putMs: 0 };
  const measured: RoomStorage = {
    ...storage,
    get: (keys) => storage.get(keys),
    async put(entries) {
      metrics.batches++;
      metrics.keys += Object.keys(entries).length;
      metrics.jsonBytes += new TextEncoder().encode(JSON.stringify(entries)).byteLength;
      const started = performance.now();
      await storage.put(entries);
      metrics.putMs += performance.now() - started;
    },
  };
  return { measured, metrics };
}

export class MachineRoom extends LiveRoom {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const { campaign } = this.session;
    const checkpoint = campaign.checkpoint.bind(campaign);
    campaign.checkpoint = async (storage, record, sim, actor) => {
      if (!sim.running || sim.won) return checkpoint(storage, record, sim, actor);
      // Capture the live world before the checkpoint's first asynchronous yield.
      const tick = sim.clock.tick;
      const live = structuredClone(sim.live);
      const progress = completedGoals(sim.live);
      const signals = activeSignals(sim.live);
      const { measured, metrics } = measureStorage(storage);
      const started = performance.now();
      await checkpoint(measured, record, sim, actor);
      await ctx.storage.sync();
      const durableMs = performance.now() - started;
      const saved = decodeSavedRun(await ctx.storage.get(CHECKPOINT_KEY));
      if (saved?.tick === tick && saved.runId === sim.clock.runId) {
        const cost = { ...metrics, durableMs };
        console.info('KINETIC_TEST_LIVE_CHECKPOINT', JSON.stringify({ tick, live, progress, signals, cost }));
      }
    };
  }
}
