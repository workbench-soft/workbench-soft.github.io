import type { EditReject } from '../shared/machine-edit-envelope.ts';
import { decodePending, outboxKey, type PendingEdit } from './outbox-record.ts';
import { matchesResult } from './outbox-recovery.ts';
import { parseEditResult } from './revision-sync.ts';
import type { DraftCause } from './outbox-queue.ts';

/** `cause` marks drafts the room never rejected: queued behind a rejection, or past the receipt horizon. */
export type RejectedEdit = { identity: string; entry: PendingEdit; receipt: EditReject; cause?: DraftCause };

export function rejectedEdit(entry: PendingEdit, receipt: EditReject, cause?: DraftCause): RejectedEdit {
  if (!matchesResult(entry, receipt)) throw new Error('Mismatched rejected edit');
  return { identity: outboxKey(entry.room, entry.participantId), entry, receipt, ...(cause ? { cause } : {}) };
}

export function decodeRejected(value: unknown, identity: string): RejectedEdit {
  if (!value || typeof value !== 'object') throw new Error('Invalid rejected edit');
  const record = value as Partial<RejectedEdit>;
  const entry = decodePending(record.entry);
  const receipt = parseEditResult(record.receipt);
  if (!entry || receipt?.t !== 'edit-reject') throw new Error('Invalid rejected edit');
  const cause = record.cause === 'dependent' || record.cause === 'ambiguous' ? record.cause : undefined;
  const decoded = rejectedEdit(entry, receipt, cause);
  if (decoded.identity !== identity || record.identity !== identity) throw new Error('Rejected edit identity mismatch');
  return decoded;
}
