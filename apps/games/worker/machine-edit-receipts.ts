import { isCommandId, type EditEnvelope } from '../src/shared/machine-edit-envelope.ts';

export const RECEIPTS_KEY = 'room-edit-receipts-v1';
export const RECEIPT_LIMIT = 128;

export type EditReceipt = { commandId: string; fingerprint: string; rev: number };

function valid(value: unknown, rev: number): value is EditReceipt {
  if (!value || typeof value !== 'object') return false;
  const entry = value as EditReceipt;
  return (
    isCommandId(entry.commandId) &&
    typeof entry.fingerprint === 'string' &&
    /^[a-f0-9]{64}$/.test(entry.fingerprint) &&
    Number.isSafeInteger(entry.rev) &&
    entry.rev > 0 &&
    entry.rev <= rev
  );
}

export function decodeReceipts(value: unknown, rev: number): EditReceipt[] {
  if (value === undefined) return [];
  if (
    !Array.isArray(value) ||
    value.length > RECEIPT_LIMIT ||
    !value.every((entry) => valid(entry, rev)) ||
    new Set(value.map((entry) => entry.commandId)).size !== value.length
  )
    throw new Error('Invalid Kinetic edit receipts');
  return value;
}

export function appendReceipt(entries: EditReceipt[], receipt: EditReceipt): EditReceipt[] {
  return [...entries, receipt].slice(-RECEIPT_LIMIT);
}

export function matchReceipt(entries: EditReceipt[], envelope: EditEnvelope, fingerprint: string) {
  const previous = entries.find((entry) => entry.commandId === envelope.commandId);
  if (!previous) return undefined;
  return previous.fingerprint === fingerprint ? previous : 'id-reused';
}
