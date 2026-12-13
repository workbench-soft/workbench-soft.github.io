import { isCommandId } from './machine-edit-envelope.ts';
import type { Blueprint } from './machine.ts';
import type { RoomRole } from './machine-participant.ts';

export const SNAPSHOT_COMMAND = 'room-snapshot';
export const SNAPSHOT_LIMIT = 8;
export const SNAPSHOT_NAME_LIMIT = 40;
export const ACTIVITY_LIMIT = 32;
/** The receipt operation of a snapshot restore. */
export const RESTORE_OP = 'snapshot-restore';
const opPattern = /^[a-z][a-z0-9-]{0,31}$/;

/** Who acted, as members see it: a roster position (0 for a guest) and a role, never an id. */
export type ActorLabel = { who: number; role?: RoomRole; self?: true; former?: true };
export type ActivityEntry = ActorLabel & { op: string; rev: number; at?: number };
export type SnapshotSummary = ActorLabel & {
  id: string;
  name: string;
  at: number;
  rev: number;
  level: number;
  /** Saved by the room itself just before a restore. */
  auto?: true;
};
export type SnapshotReason = 'forbidden' | 'running' | 'conflict' | 'missing' | 'invalid';
type Base = { t: typeof SNAPSHOT_COMMAND; v: 1; commandId: string };
export type SnapshotCommand =
  | (Base & { op: 'save'; name: string })
  | (Base & { op: 'restore'; id: string; expectedRev: number })
  | (Base & { op: 'fetch'; id: string });
export type SnapshotResult =
  | { t: 'room-snapshot-result'; commandId: string; op: SnapshotCommand['op']; ok: true; rev?: number }
  | { t: 'room-snapshot-result'; commandId: string; op: SnapshotCommand['op']; ok: false; reason: SnapshotReason };
export type SnapshotDesign = {
  t: 'room-snapshot-design';
  commandId: string;
  id: string;
  level: number;
  design: Blueprint;
};
export type SnapshotNotice = {
  t: 'room-snapshot-notice';
  phase: 'restoring' | 'restored';
  name: string;
  by: ActorLabel;
  rev?: number;
};

export const isOperation = (value: unknown): value is string => typeof value === 'string' && opPattern.test(value);

/** One line of plain text: no control characters or markup, collapsed spaces, at most 40 characters. */
export function snapshotName(value: unknown): string | undefined {
  if (typeof value !== 'string' || value.length > SNAPSHOT_NAME_LIMIT * 4) return;
  const name = value
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Cf}<>]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  return name && [...name].length <= SNAPSHOT_NAME_LIMIT ? name : undefined;
}

export function parseSnapshotCommand(value: unknown): SnapshotCommand | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const c = value as Record<string, unknown>;
  if (c.t !== SNAPSHOT_COMMAND || c.v !== 1 || !isCommandId(c.commandId)) return;
  const base = { t: SNAPSHOT_COMMAND, v: 1, commandId: c.commandId } as const;
  if (c.op === 'save') {
    const name = snapshotName(c.name);
    return name ? { ...base, op: 'save', name } : undefined;
  }
  if (!isCommandId(c.id)) return;
  if (c.op === 'fetch') return { ...base, op: 'fetch', id: c.id };
  if (c.op !== 'restore' || !Number.isSafeInteger(c.expectedRev) || (c.expectedRev as number) < 0) return;
  return { ...base, op: 'restore', id: c.id, expectedRev: c.expectedRev as number };
}
