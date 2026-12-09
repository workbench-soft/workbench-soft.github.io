import { MachineRoom as LiveRoom } from './machine-room.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import { decodeSavedRun } from '../src/shared/machine-run-checkpoint.ts';
import { decodeCampaign } from '../src/shared/machine-campaign-ledger.ts';
import { isRoomRecord } from '../src/shared/machine-room-record.ts';
import { CAMPAIGN_KEY } from './machine-room-campaign.ts';
import { PARTICIPATION_KEY, readParticipation } from './machine-participation.ts';
import { creditKey, decodeCredit } from './machine-personal-credit.ts';
import { pendingDelivery, readProfileDeliveries } from './machine-profile-delivery-record.ts';

// Isolated acceptance entrypoint; the shipped Worker never imports it.
export { default, RoomObject, MachineProfile } from './index.ts';

function ensure(value: unknown, label: string): asserts value {
  if (!value) throw Error(label);
}

export class MachineRoom extends LiveRoom {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const { session } = this;
    const victory = session.victory.bind(session);
    session.victory = async (receipt, actor) => {
      const parts = session.record.design.parts;
      const before = parts.some((p) => p.id === 'victory-before');
      const after = parts.some((p) => p.id === 'victory-after');
      if (!before && !after) return victory(receipt, actor);
      ensure(session.sim.won && !session.record.won && session.record.level === -19, 'Expected real validated victory');
      if (after) await victory(receipt, actor);
      await ctx.storage.sync();
      const values = await ctx.storage.get(['room-v1', CHECKPOINT_KEY, CAMPAIGN_KEY, PARTICIPATION_KEY]);
      const record = values.get('room-v1');
      ensure(isRoomRecord(record) && record.won === after, 'Durable victory boundary');
      ensure(JSON.stringify(record) === JSON.stringify(session.record), 'Record must match committed revision');
      const checkpoint = decodeSavedRun(values.get(CHECKPOINT_KEY));
      const { sim } = session;
      ensure(checkpoint?.schemaVersion === 2 && checkpoint.revision === record.rev, 'Durable checkpoint revision');
      ensure(checkpoint.runId === sim.clock.runId, 'Durable run identity');
      ensure(checkpoint.phase === (after ? 'victory' : 'paused'), 'Durable checkpoint phase');
      ensure(after ? checkpoint.tick === sim.clock.tick : checkpoint.tick < sim.clock.tick, 'Durable checkpoint tick');
      const expected = after ? [-19] : [];
      const campaign = decodeCampaign(values.get(CAMPAIGN_KEY));
      ensure(JSON.stringify(campaign.completed) === JSON.stringify(expected), 'Atomic campaign completion');
      const { actors } = readParticipation(values.get(PARTICIPATION_KEY), record);
      ensure(actors.length === 2, 'Only the two active contributors participate');
      const keys = actors.map(creditKey);
      const ledgers = await ctx.storage.get(keys);
      ensure(
        keys.every((key) => JSON.stringify(decodeCredit(ledgers.get(key)).completed) === JSON.stringify(expected)),
        'Atomic personal credit',
      );
      const deliveries = await readProfileDeliveries(ctx.storage);
      ensure(deliveries.length === 1 && actors.includes(deliveries[0].actor), 'Expected contributor profile link');
      ensure(pendingDelivery(deliveries[0]) === after, 'Atomic profile outbox boundary');
      console.info(
        'KINETIC_TEST_VICTORY_WITNESS',
        JSON.stringify({ checkpoint, tick: sim.clock.tick, live: sim.live, ...sim.outcome }),
      );
      console.info(before ? 'KINETIC_TEST_VICTORY_CRASH_BEFORE' : 'KINETIC_TEST_VICTORY_CRASH_AFTER');
      await new Promise<void>((resolve) => setTimeout(resolve, 30000));
      throw Error('Harness did not interrupt victory publication');
    };
  }
}
