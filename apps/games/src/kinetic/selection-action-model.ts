import { fill } from './i18n/define.ts';
import { LIMIT, WORLD, type Part } from '../shared/machine.ts';
import { inventorySnapshot } from '../shared/machine-inventory.ts';
import { locked, partBudget, usedParts } from '../shared/machine-levels.ts';
import { supportsFragmentEdits } from './revision-sync.ts';
import { selectionIds } from './selection-state.ts';
import type { SaveStatus } from './save-status.ts';
import type { EditorState } from './state.ts';
import { groupActionModel } from './group-action-plan.ts';
import { runBlocked } from './run-control-state.ts';
import { connectionsText, partsText, selectionEditCopy } from './selection-edit-copy.ts';

export type SelectionAction = 'copy' | 'paste' | 'duplicate' | 'delete';
/** Kept for callers outside this file; counts read in the page language. */
export { partsText as partCount, connectionsText as connectionCount } from './selection-edit-copy.ts';

export function selectedEditableParts(s: Pick<EditorState, 'design' | 'selected' | 'selectedIds'>) {
  const ids = new Set(selectionIds(s));
  const parts = s.design.parts.filter((part) => ids.has(part.id));
  return parts.length === ids.size && parts.every((part) => !locked(part.id)) ? parts : [];
}

export function selectionEditReason(s: EditorState, status?: SaveStatus) {
  const copy = selectionEditCopy();
  if (!s.connected) return s.localSend ? copy.reopenLocal : copy.reconnect;
  if (runBlocked(s)) return copy.runPending;
  if (s.phase !== 'edit') return copy.reset;
  if (s.localSend)
    return status === 'local-saved' ? '' : status === 'local-saving' ? copy.localSaving : copy.localRecover;
  if (!s.member) return copy.membership;
  if (s.member.role === 'viewer') return copy.viewer;
  if (!supportsFragmentEdits(s.revision)) return copy.protocol;
  if (status === 'error') return copy.storageError;
  if (!status || status === 'loading') return copy.storageOpening;
  if (!['saved', 'conflict', 'rejected'].includes(status)) return copy.pending;
  return '';
}

function duplicateLimit(s: EditorState, parts: Part[], links: number) {
  if (parts.some((part) => Math.abs(part.x + 24) > WORLD || Math.abs(part.y + 24) > WORLD))
    return selectionEditCopy().fit;
  const available = inventorySnapshot(s.design.parts, s.level);
  const counts = new Map<Part['kind'], number>();
  for (const part of parts) counts.set(part.kind, (counts.get(part.kind) ?? 0) + 1);
  if (
    parts.length > Math.min(LIMIT - s.design.parts.length, partBudget(s.level) - usedParts(s.design.parts)) ||
    [...counts].some(([kind, count]) => count > available(kind)) ||
    s.design.links.length + links > LIMIT
  )
    return selectionEditCopy().noRoom;
  return '';
}

export function selectionActionModel(s: EditorState, status?: SaveStatus, busy = false) {
  const simulationPending = runBlocked(s);
  const parts = selectedEditableParts(s);
  const ids = new Set(parts.map((part) => part.id));
  const internal = s.design.links.filter((link) => ids.has(link.from) && ids.has(link.to)).length;
  const external = s.design.links.filter((link) => ids.has(link.from) !== ids.has(link.to)).length;
  const selectionReason = parts.length ? '' : selectionEditCopy().selectParts;
  const editReason = selectionEditReason(s, status);
  const group = parts.length > 1 ? groupActionModel(s, status) : undefined;
  const duplicateReason = simulationPending
    ? editReason
    : group
      ? group.canDuplicate
        ? ''
        : group.duplicateReason
      : editReason || selectionReason || duplicateLimit(s, parts, internal);
  const deleteReason = simulationPending
    ? editReason
    : group
      ? group.canDelete
        ? ''
        : group.deleteReason
      : editReason || selectionReason;
  const copyNote = parts.length
    ? fill(selectionEditCopy().inside, { parts: partsText(parts.length), connections: connectionsText(internal) }) +
      (external
        ? fill(selectionEditCopy().external, { connections: connectionsText(external) })
        : selectionEditCopy().keepsAll)
    : selectionReason;
  return {
    count: parts.length,
    copyNote,
    editReason,
    duplicateReason,
    deleteReason,
    copy: !busy && !!parts.length,
    paste: !busy && !editReason,
    duplicate: !busy && !duplicateReason,
    delete: !busy && !deleteReason,
  };
}

export type SelectionActionModel = ReturnType<typeof selectionActionModel>;
