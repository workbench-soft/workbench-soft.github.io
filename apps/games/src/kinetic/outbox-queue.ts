import {
  parseEditEnvelope,
  type EditAck,
  type EditEnvelope,
  type EditReject,
} from '../shared/machine-edit-envelope.ts';
import { decodePending, validRoomKey, type PendingEdit } from './outbox-record.ts';
import { pendingEdit } from './outbox-recovery.ts';
import { isCommandId } from '../shared/machine-edit-envelope.ts';

/** Commands one participant MAY keep waiting per room, as the collaboration core sets. */
export const QUEUE_LIMIT = 32;
/** Single-part edits MAY queue behind a command in flight; other actions still wait for it. */
export const QUEUEABLE: ReadonlySet<string> = new Set(['put', 'edit', 'delete', 'link', 'unlink', 'disconnect']);
export type DraftCause = 'dependent' | 'ambiguous';
export type PendingQueue = { schemaVersion: 2; room: string; participantId: string; commands: EditEnvelope[] };
export type QueueDraft = { entry: PendingEdit; receipt: EditReject; cause?: DraftCause };

/** Reads both the single-command records of earlier builds and the ordered queue. */
export function decodeQueue(value: unknown): PendingEdit[] {
  if (value === undefined) return [];
  const record = value as Partial<PendingQueue>;
  if (record?.schemaVersion !== 2) return [decodePending(value)!];
  const { room, participantId, commands } = record;
  if (!validRoomKey(room) || !isCommandId(participantId) || !Array.isArray(commands))
    throw new Error('invalid outbox queue');
  const parsed = commands.map((command) => parseEditEnvelope(command));
  const ids = new Set(parsed.map((command) => command?.commandId));
  if (!parsed.length || parsed.length > QUEUE_LIMIT || ids.size !== parsed.length || !parsed.every(Boolean))
    throw new Error('invalid outbox queue');
  return parsed.map((command) => pendingEdit(room, participantId, command!));
}

export function encodeQueue(entries: readonly PendingEdit[]): PendingQueue | undefined {
  if (!entries.length) return;
  const { room, participantId } = entries[0];
  return { schemaVersion: 2, room, participantId, commands: entries.map((entry) => entry.command) };
}

/** Appends only onto the queue this tab last saw, so two tabs never interleave their commands. */
export function appendQueue(stored: PendingEdit[], entry: PendingEdit, after: readonly string[]) {
  const ids = stored.map((item) => item.command.commandId);
  if (ids.length >= QUEUE_LIMIT || ids.length !== after.length || ids.some((id, i) => id !== after[i])) return;
  return [...stored, entry];
}

/**
 * The next command assumed its predecessor would land at exactly one revision
 * after the one it expected. Only then does it move onto the acknowledged
 * revision; otherwise it keeps its revision and the server decides.
 */
export function rebaseNext(next: PendingEdit, sent: EditEnvelope, ack: EditAck): PendingEdit {
  if (ack.rev !== sent.expectedRev + 1 || next.command.expectedRev === ack.rev) return next;
  return { ...next, command: { ...next.command, expectedRev: ack.rev } };
}

/** A rejected head takes every later command with it: each was built on top of it. */
export function draftsFor(queue: readonly PendingEdit[], receipt: EditReject, cause?: DraftCause): QueueDraft[] {
  return queue.map((entry, index) => {
    if (!index) return { entry, receipt, ...(cause ? { cause } : {}) };
    const { commandId, expectedRev } = entry.command;
    const rev = Math.max(receipt.rev, expectedRev);
    return { entry, receipt: { t: 'edit-reject', commandId, rev, reason: 'conflict' }, cause: 'dependent' };
  });
}

/** Removes the head once its durable answer is known, rebasing the next command after an ack. */
export function settleQueue(
  queue: PendingEdit[],
  commandId: string,
  result?: EditAck | EditReject,
  cause?: DraftCause,
) {
  if (queue[0]?.command.commandId !== commandId) return;
  if (result?.t === 'edit-reject') return { queue: [], drafts: draftsFor(queue, result, cause) };
  const rest = queue.slice(1);
  if (result && rest.length) rest[0] = rebaseNext(rest[0], queue[0].command, result);
  return { queue: rest, drafts: [] as QueueDraft[] };
}
