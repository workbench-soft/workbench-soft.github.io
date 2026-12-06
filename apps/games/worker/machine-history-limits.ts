import type { HistoryRecord } from './machine-history-record.ts';

export const HISTORY_AUTHOR_LIMIT = 32;
export const HISTORY_ROOM_LIMIT = 128;
export const HISTORY_BYTE_LIMIT = 512 * 1024;
export const historyBytes = (value: unknown) => new TextEncoder().encode(JSON.stringify(value)).byteLength;

export function boundHistory(record: HistoryRecord): HistoryRecord {
  const counts = new Map<string, number>();
  let entries = record.entries
    .toReversed()
    .filter(({ actorId }) => {
      const count = (counts.get(actorId) ?? 0) + 1;
      counts.set(actorId, count);
      return count <= HISTORY_AUTHOR_LIMIT;
    })
    .toReversed()
    .slice(-HISTORY_ROOM_LIMIT);
  const sizes = entries.map(historyBytes);
  let size =
    historyBytes({ ...record, entries: [] }) +
    sizes.reduce((sum, bytes) => sum + bytes, 0) +
    Math.max(0, entries.length - 1);
  let removed = 0;
  while (removed < entries.length && size > HISTORY_BYTE_LIMIT) {
    size -= sizes[removed] + (entries.length - removed > 1 ? 1 : 0);
    removed++;
  }
  entries = entries.slice(removed);
  return { ...record, entries };
}
