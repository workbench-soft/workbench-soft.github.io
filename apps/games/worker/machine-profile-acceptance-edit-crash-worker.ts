import { MachineRoom as LiveRoom } from './machine-room.ts';
import { MEMBER_RECEIPTS_KEY, readReceiptJournals } from './machine-edit-receipts.ts';
import { HISTORY_KEY, decodeHistory } from './machine-history-record.ts';
import { historyHash } from './machine-edit-history.ts';

// Test-only entrypoint. Never imported by the production Worker.
export { default, RoomObject, MachineProfile } from './index.ts';

export class MachineRoom extends LiveRoom {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const { session } = this;
    const reset = session.resetTo.bind(session);
    session.resetTo = async (next, receipt, command, actor, runReceipt) => {
      const id = command?.t === 'put' && command.part?.id;
      if (!receipt || (id !== 'crash-edit-before' && id !== 'crash-edit-after'))
        return reset(next, receipt, command, actor, runReceipt);
      const after = id === 'crash-edit-after';
      if (after) {
        await reset(next, receipt, command, actor, runReceipt);
        await ctx.storage.sync();
        const saved = await ctx.storage.get(['room-v1', MEMBER_RECEIPTS_KEY, HISTORY_KEY]);
        const history = decodeHistory(saved.get(HISTORY_KEY), next.rev, next.level, await historyHash(next));
        const receipts = readReceiptJournals(saved, next.rev);
        if (
          JSON.stringify(saved.get('room-v1')) !== JSON.stringify(next) ||
          !receipts.some((entry) => entry.commandId === receipt.commandId && entry.actorId === receipt.actorId) ||
          !history?.entries.some((entry) => entry.id === receipt.commandId && entry.actorId === receipt.actorId)
        )
          throw Error('Expected atomic durable edit, receipt and history before acknowledgement');
      }
      console.info(after ? 'KINETIC_TEST_EDIT_CRASH_AFTER' : 'KINETIC_TEST_EDIT_CRASH_BEFORE');
      // The isolated harness kills the process while the command is pending.
      await new Promise<void>((resolve) => setTimeout(resolve, 30000));
      throw Error('Harness did not interrupt pending edit');
    };
  }
}
