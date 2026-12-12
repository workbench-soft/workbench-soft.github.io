import { isCommandId, type EditEnvelope } from '../src/shared/machine-edit-envelope.ts';
import { isOperation, RESTORE_OP } from '../src/shared/machine-room-records.ts';

export const RECEIPTS_KEY = 'room-edit-receipts-v1';
export const MEMBER_RECEIPTS_KEY = 'room-member-edit-receipts-v1';
export const RECEIPT_LIMIT = 128;

// `op` and `at` (server ms) feed the activity panel. Older receipts lack them.
export type EditReceipt = {
  commandId: string;
  fingerprint: string;
  rev: number;
  actorId?: string;
  op?: string;
  at?: number;
};

function valid(value: unknown, rev: number, scoped: boolean): value is EditReceipt {
  if (!value || typeof value !== 'object') return false;
  const entry = value as EditReceipt;
  return (
    isCommandId(entry.commandId) &&
    (scoped ? isCommandId(entry.actorId) : entry.actorId === undefined) &&
    typeof entry.fingerprint === 'string' &&
    /^[a-f0-9]{64}$/.test(entry.fingerprint) &&
    Number.isSafeInteger(entry.rev) &&
    entry.rev > 0 &&
    entry.rev <= rev &&
    (entry.op === undefined || isOperation(entry.op)) &&
    (entry.at === undefined || (Number.isSafeInteger(entry.at) && entry.at > 0))
  );
}

const receiptId = (entry: EditReceipt) => (entry.actorId ?? '') + ':' + entry.commandId;

export function decodeReceipts(value: unknown, rev: number, scoped = false): EditReceipt[] {
  if (value === undefined) return [];
  if (
    !Array.isArray(value) ||
    value.length > RECEIPT_LIMIT ||
    !value.every((entry) => valid(entry, rev, scoped)) ||
    new Set(value.map(receiptId)).size !== value.length
  )
    throw new Error('Invalid Kinetic edit receipts');
  return value;
}

export function readReceiptJournals(entries: ReadonlyMap<string, unknown>, rev: number): EditReceipt[] {
  return [
    ...decodeReceipts(entries.get(RECEIPTS_KEY), rev),
    ...decodeReceipts(entries.get(MEMBER_RECEIPTS_KEY), rev, true),
  ];
}

const same = (a: EditReceipt[], b: EditReceipt[]) => a.length === b.length && a.every((entry, i) => entry === b[i]);

/** An edit appends to one journal; the other one keeps its stored value and costs no row. */
export function receiptWrites(entries: EditReceipt[], previous?: EditReceipt[]) {
  const writes: Record<string, EditReceipt[]> = {};
  for (const [key, scoped] of [
    [RECEIPTS_KEY, false],
    [MEMBER_RECEIPTS_KEY, true],
  ] as const) {
    const journal = entries.filter((entry) => (entry.actorId !== undefined) === scoped);
    const before = previous?.filter((entry) => (entry.actorId !== undefined) === scoped);
    if (!before || !same(journal, before)) writes[key] = journal;
  }
  return writes;
}

export function appendReceipt(entries: EditReceipt[], receipt: EditReceipt): EditReceipt[] {
  const scoped = receipt.actorId !== undefined;
  const sameScope = (entry: EditReceipt) => (entry.actorId !== undefined) === scoped;
  return [
    ...entries.filter((entry) => !sameScope(entry)),
    ...[...entries.filter(sameScope), receipt].slice(-RECEIPT_LIMIT),
  ];
}

export function matchReceipt(entries: EditReceipt[], envelope: EditEnvelope, fingerprint: string, actorId?: string) {
  const previous = entries.find((entry) => entry.actorId === actorId && entry.commandId === envelope.commandId);
  if (!previous) return undefined;
  return previous.fingerprint === fingerprint ? previous : 'id-reused';
}

export function coversEditRevisions(entries: EditReceipt[], expectedRev: number, currentRev: number): boolean {
  // A missing receipt can be a mission change, reset, victory, legacy edit, or journal eviction.
  if (expectedRev >= currentRev || currentRev - expectedRev > entries.length) return false;
  // A snapshot restore replaces the design, so it never admits a concurrent placement.
  const edits = entries.filter(({ op }) => op !== RESTORE_OP);
  return (
    new Set(edits.filter(({ rev }) => rev > expectedRev && rev <= currentRev).map(({ rev }) => rev)).size ===
    currentRev - expectedRev
  );
}
