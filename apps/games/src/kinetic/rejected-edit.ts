import type { EditReject } from '../shared/machine-edit-envelope.ts';
import { decodePending, outboxKey, type PendingEdit } from './outbox-record.ts';
import { matchesResult } from './outbox-recovery.ts';
import { parseEditResult } from './revision-sync.ts';

export type RejectedEdit = { identity: string; entry: PendingEdit; receipt: EditReject };

export function rejectedEdit(entry: PendingEdit, receipt: EditReject): RejectedEdit {
  if (!matchesResult(entry, receipt)) throw new Error('Mismatched rejected edit');
  return { identity: outboxKey(entry.room, entry.participantId), entry, receipt };
}

export function decodeRejected(value: unknown, identity: string): RejectedEdit {
  if (!value || typeof value !== 'object') throw new Error('Invalid rejected edit');
  const record = value as Partial<RejectedEdit>;
  const entry = decodePending(record.entry);
  const receipt = parseEditResult(record.receipt);
  if (!entry || receipt?.t !== 'edit-reject') throw new Error('Invalid rejected edit');
  const decoded = rejectedEdit(entry, receipt);
  if (decoded.identity !== identity || record.identity !== identity) throw new Error('Rejected edit identity mismatch');
  return decoded;
}
