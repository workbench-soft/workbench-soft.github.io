import { EDIT_PROTOCOL, type EditAck, type EditReject, type EditEnvelope } from '../shared/machine-edit-envelope.ts';
import type { PendingEdit } from './outbox-record.ts';
import { editCapability } from './edit-capability.ts';

export function pendingEdit(room: string, participantId: string, command: EditEnvelope): PendingEdit {
  return { schemaVersion: 1, room, participantId, command };
}

export type Recovery = 'retry-original' | 'hold' | 'unsupported';

export function recoveryAction(
  entry: PendingEdit,
  serverRev: number,
  protocol: number,
  capabilities?: readonly string[],
): Recovery {
  if (protocol !== EDIT_PROTOCOL) return 'unsupported';
  const capability = editCapability(entry.command.edit);
  if (capability && !capabilities?.includes(capability)) return 'unsupported';
  if (!Number.isSafeInteger(serverRev) || serverRev < entry.command.expectedRev) return 'hold';
  // Even if the server advanced, retry exactly the original envelope to recover a lost receipt.
  // The server either returns the existing receipt or rejects the stale revision.
  return 'retry-original';
}

export function matchesResult(entry: PendingEdit, result: EditAck | EditReject): boolean {
  if (entry.command.commandId !== result.commandId || !Number.isSafeInteger(result.rev)) return false;
  return result.t === 'edit-ack'
    ? result.rev === entry.command.expectedRev + 1
    : result.rev >= entry.command.expectedRev;
}
