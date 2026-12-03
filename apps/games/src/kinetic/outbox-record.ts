import { isCommandId, parseEditEnvelope, type EditEnvelope } from '../shared/machine-edit-envelope.ts';

export type PendingEdit = {
  schemaVersion: 1;
  room: string;
  participantId: string;
  command: EditEnvelope;
};

export const validRoomKey = (room: unknown): room is string =>
  typeof room === 'string' && /^(p-)?[a-f0-9]{24}$/.test(room);

export function outboxKey(room: string, participantId: string) {
  if (!validRoomKey(room) || !isCommandId(participantId)) throw new Error('Invalid outbox identity');
  return room + ':' + participantId;
}

export function decodePending(value: unknown): PendingEdit | undefined {
  if (value === undefined) return;
  if (!value || typeof value !== 'object') throw new Error('Invalid saved command');
  const entry = value as PendingEdit;
  const command = parseEditEnvelope(entry.command);
  if (entry.schemaVersion !== 1 || !validRoomKey(entry.room) || !isCommandId(entry.participantId) || !command) {
    throw new Error('Invalid saved command');
  }
  return { schemaVersion: 1, room: entry.room, participantId: entry.participantId, command };
}
