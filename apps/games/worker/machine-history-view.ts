import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import { applyHistoryPatch } from '../src/shared/machine-history-apply.ts';
import type { HistoryHead, HistoryView } from '../src/shared/machine-history-command.ts';
import { historyLabels, type HistoryEntry } from './machine-history-record.ts';

export function historyHead(entries: HistoryEntry[], actorId: string, undo: boolean) {
  const own = entries.filter((entry) => entry.actorId === actorId && entry.undone !== undo);
  return undo ? own.at(-1) : own[0];
}

export function historySummary(entries: HistoryEntry[], record: RoomRecord, actorId?: string): HistoryView | undefined {
  if (!isCommandId(actorId)) return;
  const own = entries.filter((entry) => entry.actorId === actorId);
  const head = (undo: boolean): HistoryHead | undefined => {
    const entry = historyHead(entries, actorId, undo);
    if (!entry) return;
    const reason = entry.blocked ? 'changed' : applyHistoryPatch(record.design, record.level, entry.patch, undo).reason;
    return { id: entry.id, label: historyLabels[entry.operation], canApply: !reason, ...(reason ? { reason } : {}) };
  };
  const undo = head(true),
    redo = head(false);
  return {
    actorId,
    undoCount: own.filter((entry) => !entry.undone).length,
    redoCount: own.filter((entry) => entry.undone).length,
    ...(undo ? { undo } : {}),
    ...(redo ? { redo } : {}),
  };
}
