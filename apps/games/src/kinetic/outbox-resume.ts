import type { EditAck, EditReject } from '../shared/machine-edit-envelope.ts';
import type { ResumeReceipts } from '../shared/machine-resume.ts';
import type { PendingEdit } from './outbox-record.ts';
import { matchesResult } from './outbox-recovery.ts';

/** How long a client waits for `receipts`. Workers built before the handshake never answer. */
export const RESUME_WAIT = 3000;

export type ResumeDecision =
  | { kind: 'wait' }
  | { kind: 'send' }
  | { kind: 'ack'; receipt: EditAck }
  | { kind: 'ambiguous'; receipt: EditReject };

/**
 * What the head of the queue does with the room's answer. Only the head can ever
 * have been sent. An unknown command built before the horizon may have committed
 * and lost its receipt, so it becomes a draft rather than a blind replay.
 */
export function resumeDecision(head: PendingEdit, answer: ResumeReceipts): ResumeDecision {
  const { commandId, expectedRev } = head.command;
  const found = answer.receipts.find((entry) => entry.commandId === commandId);
  if (!found) return { kind: 'wait' };
  const ambiguous: ResumeDecision = {
    kind: 'ambiguous',
    receipt: { t: 'edit-reject', commandId, rev: Math.max(answer.rev, expectedRev), reason: 'conflict' },
  };
  if (found.status === 'committed') {
    const receipt: EditAck = { t: 'edit-ack', commandId, rev: found.rev };
    return matchesResult(head, receipt) ? { kind: 'ack', receipt } : ambiguous;
  }
  return expectedRev >= answer.horizonRev && expectedRev <= answer.rev ? { kind: 'send' } : ambiguous;
}
