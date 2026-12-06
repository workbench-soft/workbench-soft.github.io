import { LIMIT, WORLD, type Part } from '../shared/machine.ts';
import { inventorySnapshot } from '../shared/machine-inventory.ts';
import { locked, partBudget, usedParts } from '../shared/machine-levels.ts';
import { supportsFragmentEdits } from './revision-sync.ts';
import { selectionIds } from './selection-state.ts';
import type { SaveStatus } from './save-status.ts';
import type { EditorState } from './state.ts';
import { groupActionModel } from './group-action-plan.ts';
import { runBlocked } from './run-control-state.ts';

export type SelectionAction = 'copy' | 'paste' | 'duplicate' | 'delete';
export const partCount = (count: number) => `${count} ${count === 1 ? 'part' : 'parts'}`;
export const connectionCount = (count: number) => `${count} ${count === 1 ? 'connection' : 'connections'}`;

export function selectedEditableParts(s: Pick<EditorState, 'design' | 'selected' | 'selectedIds'>) {
  const ids = new Set(selectionIds(s));
  const parts = s.design.parts.filter((part) => ids.has(part.id));
  return parts.length === ids.size && parts.every((part) => !locked(part.id)) ? parts : [];
}

export function selectionEditReason(s: EditorState, status?: SaveStatus) {
  if (!s.connected)
    return s.localSend ? 'Reopen the local project before changing parts.' : 'Reconnect before changing the selection.';
  if (runBlocked(s)) return 'Wait for the saved simulation action before changing the selection.';
  if (s.phase !== 'edit') return 'Reset the simulation before changing parts.';
  if (s.localSend)
    return status === 'local-saved'
      ? ''
      : status === 'local-saving'
        ? 'Wait for the local project to finish saving.'
        : 'Recover or reopen the local project before changing parts.';
  if (!s.member) return 'Room membership is required to change parts.';
  if (s.member.role === 'viewer') return 'View-only members can copy parts but cannot change the workshop.';
  if (!supportsFragmentEdits(s.revision))
    return 'Selection editing is unavailable in this room. Reconnect to check support.';
  if (status === 'error') return 'Local edit storage is unavailable. Reload before editing.';
  if (!status || status === 'loading') return 'Opening local edit storage before editing.';
  if (!['saved', 'conflict', 'rejected'].includes(status)) return 'Wait for the pending edit to be confirmed.';
  return '';
}

function duplicateLimit(s: EditorState, parts: Part[], links: number) {
  if (parts.some((part) => Math.abs(part.x + 24) > WORLD || Math.abs(part.y + 24) > WORLD))
    return 'The whole selection must fit 24 px right and down inside the workshop to duplicate.';
  const available = inventorySnapshot(s.design.parts, s.level);
  const counts = new Map<Part['kind'], number>();
  for (const part of parts) counts.set(part.kind, (counts.get(part.kind) ?? 0) + 1);
  if (
    parts.length > Math.min(LIMIT - s.design.parts.length, partBudget(s.level) - usedParts(s.design.parts)) ||
    [...counts].some(([kind, count]) => count > available(kind)) ||
    s.design.links.length + links > LIMIT
  )
    return 'There is not enough room or available inventory to duplicate the whole selection.';
  return '';
}

export function selectionActionModel(s: EditorState, status?: SaveStatus, busy = false) {
  const simulationPending = runBlocked(s);
  const parts = selectedEditableParts(s);
  const ids = new Set(parts.map((part) => part.id));
  const internal = s.design.links.filter((link) => ids.has(link.from) && ids.has(link.to)).length;
  const external = s.design.links.filter((link) => ids.has(link.from) !== ids.has(link.to)).length;
  const selectionReason = parts.length ? '' : 'Select one or more editable parts to copy, duplicate or delete.';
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
    ? `${partCount(parts.length)} · ${connectionCount(internal)} inside the selection. ` +
      (external
        ? `${connectionCount(external)} to other parts will be left out of copies.`
        : 'Copies keep all internal connections.')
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
