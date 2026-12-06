import type { EditAck, EditReject } from '../shared/machine-edit-envelope.ts';
import type { PendingEdit } from './outbox-record.ts';
import type { OutboxStorage } from './outbox-storage.ts';

export type Storage = Pick<OutboxStorage, 'read' | 'stage' | 'settle'>;
export type SettledEdit = (entry: PendingEdit, receipt: EditAck | EditReject) => void;

export async function stagePending(storage: Storage, entry: PendingEdit) {
  const inserted = await storage.stage(entry);
  return {
    inserted,
    pending: inserted ? entry : await storage.read(entry.room, entry.participantId),
  };
}

export async function settlePending(storage: Storage, entry: PendingEdit, receipt: EditAck | EditReject) {
  const { room, participantId, command } = entry;
  await storage.settle(room, participantId, command.commandId, receipt.t === 'edit-reject' ? receipt : undefined);
  const remaining = await storage.read(room, participantId);
  if (remaining?.command.commandId === command.commandId) throw new Error('Unsettled edit');
  return remaining;
}
