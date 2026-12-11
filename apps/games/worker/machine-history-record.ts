import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import { decodeHistoryPatch } from '../src/shared/machine-history-decode.ts';
import type { HistoryPatch } from '../src/shared/machine-history-patch.ts';
import {
  HISTORY_AUTHOR_LIMIT,
  HISTORY_ROOM_LIMIT,
  HISTORY_BYTE_LIMIT,
  historyBytes,
} from './machine-history-limits.ts';
import { SERVER_TEXT } from './machine-run-notices.ts';

export const HISTORY_KEY = 'room-edit-history-v1';
export const historyLabels = {
  put: SERVER_TEXT.historyPut,
  edit: SERVER_TEXT.historyEdit,
  delete: SERVER_TEXT.historyDelete,
  link: SERVER_TEXT.historyLink,
  unlink: SERVER_TEXT.historyUnlink,
  disconnect: SERVER_TEXT.historyDisconnect,
  'translate-parts': SERVER_TEXT.historyMove,
  'delete-parts': SERVER_TEXT.historyDeleteSelection,
  'insert-fragment': SERVER_TEXT.historyInsert,
  'duplicate-parts': SERVER_TEXT.historyDuplicate,
  'arrange-parts': SERVER_TEXT.historyArrange,
  'save-part-group': SERVER_TEXT.historyGroup,
  'remove-part-group': SERVER_TEXT.historyUngroup,
} as const;
export type HistoryOperation = keyof typeof historyLabels;
export type HistoryEntry = {
  id: string;
  actorId: string;
  rev: number;
  operation: HistoryOperation;
  undone: boolean;
  blocked: boolean;
  patch: HistoryPatch;
};
export type HistoryRecord = { schemaVersion: 1; rev: number; level: number; hash: string; entries: HistoryEntry[] };

function entry(value: unknown, rev: number): HistoryEntry | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const item = value as HistoryEntry;
  if (
    !isCommandId(item.id) ||
    !isCommandId(item.actorId) ||
    !Number.isSafeInteger(item.rev) ||
    item.rev < 1 ||
    item.rev > rev ||
    !Object.hasOwn(historyLabels, item.operation) ||
    typeof item.undone !== 'boolean' ||
    typeof item.blocked !== 'boolean'
  )
    return;
  const patch = decodeHistoryPatch(item.patch);
  return patch
    ? {
        id: item.id,
        actorId: item.actorId,
        rev: item.rev,
        operation: item.operation,
        undone: item.undone,
        blocked: item.blocked,
        patch,
      }
    : undefined;
}

export function decodeHistory(value: unknown, rev: number, level: number, hash: string): HistoryRecord | undefined {
  try {
    if (!value || typeof value !== 'object' || Array.isArray(value) || historyBytes(value) > HISTORY_BYTE_LIMIT) return;
    const saved = value as HistoryRecord;
    if (
      saved.schemaVersion !== 1 ||
      saved.rev !== rev ||
      saved.level !== level ||
      saved.hash !== hash ||
      !Array.isArray(saved.entries) ||
      saved.entries.length > HISTORY_ROOM_LIMIT
    )
      return;
    const entries: HistoryEntry[] = [],
      ids = new Set<string>(),
      counts = new Map<string, number>(),
      undone = new Set<string>();
    for (const raw of saved.entries) {
      const item = entry(raw, rev);
      if (!item || item.rev <= (entries.at(-1)?.rev ?? 0)) return;
      const key = item.actorId + ':' + item.id,
        count = (counts.get(item.actorId) ?? 0) + 1;
      if (ids.has(key) || count > HISTORY_AUTHOR_LIMIT) return;
      if (!item.undone && undone.has(item.actorId)) return;
      if (item.undone) undone.add(item.actorId);
      ids.add(key);
      counts.set(item.actorId, count);
      entries.push(item);
    }
    return { schemaVersion: 1, rev, level, hash, entries };
  } catch {
    return undefined;
  }
}
