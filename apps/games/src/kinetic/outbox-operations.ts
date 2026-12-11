import type { EditAck, EditReject } from '../shared/machine-edit-envelope.ts';
import type { PendingEdit } from './outbox-record.ts';
import type { OutboxStorage } from './outbox-storage.ts';
import { draftsFor, type DraftCause } from './outbox-queue.ts';

export type Storage = Pick<OutboxStorage, 'read' | 'readQueue' | 'stage' | 'settle'>;
export type SettledEdit = (entry: PendingEdit, receipt: EditAck | EditReject) => void;

/** Appends behind the commands this tab holds; another tab's change leaves the stored queue as it is. */
export async function stagePending(storage: Storage, entry: PendingEdit, queue: readonly PendingEdit[]) {
  const after = queue.map((item) => item.command.commandId);
  const inserted = await storage.stage(entry, after);
  return { inserted, queue: await storage.readQueue(entry.room, entry.participantId) };
}

/** Settles the head durably and returns what is left, with every command the answer turned into a draft. */
export async function settlePending(
  storage: Storage,
  queue: readonly PendingEdit[],
  receipt: EditAck | EditReject,
  cause?: DraftCause,
) {
  const { room, participantId, command } = queue[0];
  const drafts = receipt.t === 'edit-reject' ? draftsFor(queue, receipt, cause) : [];
  await storage.settle(room, participantId, command.commandId, receipt, cause);
  const remaining = await storage.readQueue(room, participantId);
  if (remaining.some((entry) => entry.command.commandId === command.commandId)) throw new Error('Unsettled edit');
  return { remaining, settled: drafts.length ? drafts : [{ entry: queue[0], receipt }] };
}
