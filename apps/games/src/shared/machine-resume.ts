import { isCommandId } from './machine-edit-envelope.ts';

export const RESUME = 'resume';
export const RECEIPTS = 'receipts';
export const RESUME_PROTOCOL = 1;
/** Matches the per-room, per-participant outbox limit in the collaboration core. */
export const RESUME_LIMIT = 32;

/** Sent after `welcome` by a client that still holds commands without a durable answer. */
export type ResumeRequest = {
  t: typeof RESUME;
  v: typeof RESUME_PROTOCOL;
  lastRev: number;
  pending: string[];
  snapshot?: true;
};
export type ResumeReceipt =
  | { commandId: string; rev: number; status: 'committed' }
  | { commandId: string; status: 'unknown' };
/** `horizonRev`: a command whose expected revision is at or after it still has its receipt if it committed. */
export type ResumeReceipts = {
  t: typeof RECEIPTS;
  v: typeof RESUME_PROTOCOL;
  rev: number;
  receipts: ResumeReceipt[];
  horizonRev: number;
};

const revision = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const ids = (value: unknown): value is string[] =>
  Array.isArray(value) &&
  value.length <= RESUME_LIMIT &&
  value.every(isCommandId) &&
  new Set(value).size === value.length;

export const isResumeMessage = (value: { t?: unknown }) => value.t === RESUME;

export function parseResumeRequest(value: unknown): ResumeRequest | undefined {
  if (!object(value) || value.t !== RESUME || value.v !== RESUME_PROTOCOL) return;
  const { lastRev, pending, snapshot } = value;
  if (!revision(lastRev) || !ids(pending) || (snapshot !== undefined && snapshot !== true)) return;
  return { t: RESUME, v: RESUME_PROTOCOL, lastRev, pending: [...pending], ...(snapshot ? { snapshot } : {}) };
}

function receipt(value: unknown): ResumeReceipt | undefined {
  if (!object(value) || !isCommandId(value.commandId)) return;
  if (value.status === 'unknown') return { commandId: value.commandId, status: 'unknown' };
  if (value.status === 'committed' && revision(value.rev) && value.rev > 0)
    return { commandId: value.commandId, rev: value.rev, status: 'committed' };
}

export function parseResumeReceipts(value: unknown): ResumeReceipts | undefined {
  if (!object(value) || value.t !== RECEIPTS || value.v !== RESUME_PROTOCOL) return;
  const { rev, horizonRev } = value;
  if (!revision(rev) || !revision(horizonRev) || horizonRev > rev || !Array.isArray(value.receipts)) return;
  if (value.receipts.length > RESUME_LIMIT) return;
  const receipts = value.receipts.map(receipt);
  if (!receipts.every((entry) => entry && (entry.status === 'unknown' || entry.rev <= rev))) return;
  return { t: RECEIPTS, v: RESUME_PROTOCOL, rev, receipts: receipts as ResumeReceipt[], horizonRev };
}
