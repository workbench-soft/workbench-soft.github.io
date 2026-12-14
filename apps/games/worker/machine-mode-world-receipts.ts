import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import { decodeReceipts, type EditReceipt } from './machine-edit-receipts.ts';

export const WORLD_RECEIPT_LIMIT = 32;

// Earlier worlds have only command IDs. Retain them as ambiguous tombstones;
// only an exact fingerprint and committed revision can prove a replay.
export function validWorldReceipts(commands: unknown, receipts: unknown, rev: number): boolean {
  if (
    commands !== undefined &&
    (!Array.isArray(commands) ||
      commands.length > WORLD_RECEIPT_LIMIT ||
      !commands.every(isCommandId) ||
      new Set(commands).size !== commands.length)
  )
    return false;
  try {
    const entries = decodeReceipts(receipts, rev);
    return (
      entries.length <= WORLD_RECEIPT_LIMIT &&
      entries.every((entry, index) => {
        const previous = entries[index - 1];
        return Array.isArray(commands) && commands.includes(entry.commandId) && (!previous || previous.rev < entry.rev);
      })
    );
  } catch {
    return false;
  }
}

export function appendWorldReceipt(
  commands: string[] = [],
  receipts: EditReceipt[] = [],
  receipt: EditReceipt,
) {
  const ids = [...commands, receipt.commandId].slice(-WORLD_RECEIPT_LIMIT);
  return {
    commands: ids,
    receipts: [...receipts, receipt].filter((entry) => ids.includes(entry.commandId)),
  };
}
