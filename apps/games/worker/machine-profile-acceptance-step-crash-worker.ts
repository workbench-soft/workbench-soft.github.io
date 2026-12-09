import { MachineRoom as LiveRoom } from './machine-room.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import { decodeSavedRun } from '../src/shared/machine-run-checkpoint.ts';
import { decodeRunControls, RUN_CONTROLS_KEY } from './machine-run-control-record.ts';

// Only the disposable local acceptance configuration imports this subclass.
export { default, RoomObject, MachineProfile } from './index.ts';

const beforeId = '00000000-0000-4000-8000-000000000001';
const afterId = '00000000-0000-4000-8000-000000000002';

export class MachineRoom extends LiveRoom {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const { session } = this;
    const transition = session.transition.bind(session);
    session.transition = async (actor, events, receipt) => {
      const id = receipt?.commandId;
      const before = id === beforeId;
      const after = id === afterId;
      if (!before) await transition(actor, events, receipt);
      if (!receipt || (!before && !after && receipt.tick !== 1)) return;
      await ctx.storage.sync();
      const entries = await ctx.storage.get([CHECKPOINT_KEY, RUN_CONTROLS_KEY]);
      const saved = decodeSavedRun(entries.get(CHECKPOINT_KEY));
      const controls = decodeRunControls(entries.get(RUN_CONTROLS_KEY));
      const tick = receipt.tick - Number(before);
      if (
        !saved ||
        saved.schemaVersion !== 2 ||
        saved.tick !== tick ||
        saved.runId !== receipt.runId ||
        saved.controlRev !== receipt.controlRev - Number(before) ||
        !controls ||
        controls.controlRev !== saved.controlRev ||
        controls.receipts.some((r) => r.commandId === id && r.actorId === receipt.actorId) === before
      )
        throw Error('Unexpected durable checkpoint or receipt at crash boundary');
      if (!before) {
        const { live, outcome } = session.sim;
        console.info('KINETIC_TEST_STEP_WITNESS', JSON.stringify({ tick, live, ...outcome }));
      }
      if (!before && !after) return;
      console.info(before ? 'KINETIC_TEST_STEP_CRASH_BEFORE' : 'KINETIC_TEST_STEP_CRASH_AFTER');
      await new Promise<void>((resolve) => setTimeout(resolve, 30000));
      throw Error('Harness did not interrupt pending step');
    };
  }
}
