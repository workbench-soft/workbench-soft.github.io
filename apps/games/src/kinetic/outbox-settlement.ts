import type { SettledEdit } from './outbox-operations.ts';
import type { PendingEdit } from './outbox-record.ts';
import type { Receipt } from './outbox-flight.ts';
import { outboxNoticeCopy } from './outbox-notice-copy.ts';
export type EditSettlement = (edit: object, accepted: boolean) => void;
export const settlementOutcome = (receipt: Receipt) =>
  receipt.t === 'edit-ack' ? undefined : receipt.reason === 'conflict' ? 'conflict' : 'rejected';

export function reportSettlement(listener: EditSettlement | undefined, edit: object, accepted: boolean) {
  try {
    listener?.(edit, accepted);
  } catch {
    // Presentation must never turn an already committed edit into a storage failure.
  }
}
export function reportEditCommit(listener: SettledEdit | undefined, pending: PendingEdit, receipt: Receipt) {
  try {
    listener?.(pending, receipt);
  } catch {
    /* Committed storage is independent of presentation. */
  }
}
export function reportEditSettlement(
  committed: SettledEdit | undefined,
  settled: EditSettlement | undefined,
  pending: PendingEdit,
  receipt: Receipt,
) {
  reportSettlement(settled, pending.command.edit, receipt.t === 'edit-ack');
  reportEditCommit(committed, pending, receipt);
}

export function rejectStage(notice: (message: string) => void, listener: EditSettlement | undefined, edit: object) {
  reportSettlement(listener, edit, false);
  notice(outboxNoticeCopy().otherTab);
}
