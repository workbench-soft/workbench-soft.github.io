import { MachineRoom as LiveRoom } from './machine-room.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import { decodeSavedRun } from '../src/shared/machine-run-checkpoint.ts';
import { activeSignals } from '../src/shared/machine-signals.ts';
import { completedGoals } from '../src/shared/machine-objectives.ts';

// Isolated CI entrypoint: never imported by the production Worker.
export { default, RoomObject, MachineProfile } from './index.ts';

export class MachineRoom extends LiveRoom {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const { session } = this;
    const checkpoint = session.checkpoint.bind(session);
    session.checkpoint = async (actor?: string) => {
      const { sim } = session;
      if (!sim.running || sim.won) return checkpoint(actor);
      // Capture the live world before the checkpoint's first asynchronous yield.
      const tick = sim.clock.tick;
      const live = structuredClone(sim.live);
      const progress = completedGoals(sim.live);
      const signals = activeSignals(sim.live);
      await checkpoint(actor);
      const saved = decodeSavedRun(await ctx.storage.get(CHECKPOINT_KEY));
      if (saved?.tick === tick && saved.runId === sim.clock.runId) {
        console.info('KINETIC_TEST_LIVE_CHECKPOINT', JSON.stringify({ tick, live, progress, signals }));
      }
    };
  }
}
