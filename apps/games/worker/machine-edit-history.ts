import { groupSignature } from '../src/shared/machine-part-groups.ts';
import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import { isHistoryEdit, type HistoryEdit } from '../src/shared/machine-history-command.ts';
import type { Command } from '../src/shared/machine-commands.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import { partSignature } from '../src/shared/machine-part-settings.ts';
import { linkSignature } from '../src/shared/machine-wire-roles.ts';
import { historyPatch, historyTouches, historyOverlaps } from '../src/shared/machine-history-patch.ts';
import { applyHistoryPatch } from '../src/shared/machine-history-apply.ts';
import type { EditReceipt } from './machine-edit-receipts.ts';
import { historySummary, historyHead } from './machine-history-view.ts';
import { decodeHistory, type HistoryRecord, type HistoryOperation } from './machine-history-record.ts';
import { boundHistory } from './machine-history-limits.ts';

export async function historyHash(record: RoomRecord): Promise<string> {
  const design: unknown[] = [record.design.parts.map(partSignature), record.design.links.map(linkSignature)];
  if (record.design.groups?.length) design.push(record.design.groups.map(groupSignature));
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(design)));
  return Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('');
}

export class RoomEditHistory {
  private value: HistoryRecord = { schemaVersion: 1, rev: 0, level: -1, hash: '', entries: [] };
  async load(value: unknown, record: RoomRecord) {
    const hash = await historyHash(record);
    this.value = decodeHistory(value, record.rev, record.level, hash) ?? {
      schemaVersion: 1,
      rev: record.rev,
      level: record.level,
      hash,
      entries: [],
    };
  }
  view(record: RoomRecord, actorId?: string) {
    return historySummary(this.value.entries, record, actorId);
  }
  has(actorId: string | undefined, id: string) {
    return this.value.entries.some((entry) => entry.actorId === actorId && entry.id === id);
  }
  apply(record: RoomRecord, edit: HistoryEdit, actorId: string) {
    const undo = edit.t === 'history-undo',
      entry = historyHead(this.value.entries, actorId, undo);
    if (!entry || entry.id !== edit.id || entry.blocked) return;
    return applyHistoryPatch(record.design, record.level, entry.patch, undo).design;
  }
  async prepare(
    before: RoomRecord,
    next: RoomRecord,
    receipt?: EditReceipt,
    command?: Command,
    clear = command?.t === 'level',
  ) {
    let entries = clear ? [] : this.value.entries;
    const patch = historyPatch(before.design, next.design),
      touched = historyTouches(patch);
    if (touched.size && !clear) {
      const actorId = receipt?.actorId;
      entries = entries.map((entry) =>
        entry.actorId !== actorId && historyOverlaps(entry.patch, touched) ? { ...entry, blocked: true } : entry,
      );
      if (isHistoryEdit(command)) {
        entries = entries.map((entry) =>
          entry.actorId === actorId && entry.id === command.id
            ? { ...entry, undone: command.t === 'history-undo' }
            : entry,
        );
      } else if (receipt && command && isCommandId(actorId)) {
        entries = entries.filter((entry) => entry.actorId !== actorId || !entry.undone);
        entries.push({
          id: receipt.commandId,
          actorId,
          rev: next.rev,
          operation: command.t as HistoryOperation,
          undone: false,
          blocked: false,
          patch,
        });
      }
    }
    const hash =
      before.design === next.design && before.level === next.level ? this.value.hash : await historyHash(next);
    return boundHistory({ schemaVersion: 1, rev: next.rev, level: next.level, hash, entries });
  }
  committed(value: HistoryRecord) {
    this.value = value;
  }
}
