import { isCommandId } from '../shared/machine-edit-envelope.ts';
import {
  ACTIVITY_LIMIT,
  isOperation,
  SNAPSHOT_LIMIT,
  snapshotName,
  type ActivityEntry,
  type ActorLabel,
  type SnapshotSummary,
} from '../shared/machine-room-records.ts';
import type { EditorState } from './state.ts';

export type RoomRecordsView = { activity: ActivityEntry[]; snapshots: SnapshotSummary[] };
const views = new WeakMap<EditorState, RoomRecordsView>();
const whole = (value: unknown, min = 0) => Number.isSafeInteger(value) && (value as number) >= min;

function validLabel(value: Partial<ActorLabel>) {
  return (
    whole(value.who) &&
    (value.role === undefined || value.role === 'owner' || value.role === 'editor' || value.role === 'viewer') &&
    (value.self === undefined || value.self === true) &&
    (value.former === undefined || value.former === true)
  );
}

function validActivity(value: unknown): value is ActivityEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as ActivityEntry;
  return (
    validLabel(entry) && isOperation(entry.op) && whole(entry.rev) && (entry.at === undefined || whole(entry.at, 1))
  );
}

function validSnapshot(value: unknown): value is SnapshotSummary {
  if (!value || typeof value !== 'object') return false;
  const entry = value as SnapshotSummary;
  return (
    validLabel(entry) &&
    isCommandId(entry.id) &&
    snapshotName(entry.name) === entry.name &&
    whole(entry.at, 1) &&
    whole(entry.rev) &&
    Number.isSafeInteger(entry.level) &&
    (entry.auto === undefined || entry.auto === true)
  );
}

const list = <T>(value: unknown, valid: (item: unknown) => item is T, limit: number): T[] =>
  Array.isArray(value) ? value.filter(valid).slice(0, limit) : [];

/** Rooms on older Workers send neither field and read as empty lists. */
export function rememberRecords(s: EditorState, msg: { activity?: unknown; snapshots?: unknown }) {
  views.set(s, {
    activity: list(msg.activity, validActivity, ACTIVITY_LIMIT),
    snapshots: list(msg.snapshots, validSnapshot, SNAPSHOT_LIMIT),
  });
}

export const roomRecords = (s: EditorState): RoomRecordsView => views.get(s) ?? { activity: [], snapshots: [] };
