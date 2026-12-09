import { planGroupAction, type DuplicateParts, type DeleteParts } from '../shared/machine-group-actions.ts';
import type { EditorState } from './state.ts';
import { selectedBases, groupDelta } from './group-translation.ts';
import { selectionCount, type SelectionState } from './selection-state.ts';
import { supportsGroupActions } from './revision-sync.ts';
import type { SaveStatus } from './save-status.ts';

export type GroupAction = 'duplicate' | 'delete';
export type GroupActionState = SelectionState &
  Pick<EditorState, 'design' | 'level' | 'connected' | 'running' | 'member'> &
  Partial<Pick<EditorState, 'phase' | 'revision' | 'localSend'>>;
type Plan = { command: DuplicateParts | DeleteParts; reason?: never } | { command?: never; reason: string };

export function groupActionUnavailable(s: GroupActionState, status?: SaveStatus): string {
  if (!s.connected)
    return s.localSend
      ? 'The local project is not ready. Reopen it before editing this selection.'
      : 'Reconnect to duplicate or delete this selection.';
  if (s.running || s.phase !== 'edit') return 'Reset the simulation before duplicating or deleting a selection.';
  if (s.localSend) {
    if (status === 'local-saved' || status === 'local-conflict-saved') return '';
    return status === 'local-saving'
      ? 'Wait for this local project to finish saving before editing this selection.'
      : 'Recover or reopen this local project before editing this selection.';
  }
  if (!s.member?.participantId) return 'Room membership is required for group actions.';
  if (s.member.role === 'viewer') return 'View-only members cannot duplicate or delete a selection.';
  if (!supportsGroupActions(s.revision))
    return 'Group actions are unavailable in this room. Reconnect to check support.';
  if (status === 'error') return 'Local edit storage is unavailable. Reload before editing this selection.';
  if (!status || status === 'loading') return 'Opening local edit storage before editing this selection.';
  if (status !== 'saved' && status !== 'conflict' && status !== 'rejected')
    return 'Wait for the pending edit to be confirmed before editing this selection.';
  return '';
}

function previewIds(s: GroupActionState): () => string {
  const used = new Set([...s.design.parts, ...s.design.links, ...(s.design.groups ?? [])].map(({ id }) => id));
  let index = 0;
  return () => {
    let id: string;
    do id = 'group-preview-' + index++;
    while (used.has(id));
    used.add(id);
    return id;
  };
}

export function groupActionPlan(
  s: GroupActionState,
  action: GroupAction,
  status?: SaveStatus,
  makeId = previewIds(s),
): Plan {
  const reason = groupActionUnavailable(s, status);
  if (reason) return { reason };
  const bases = selectedBases(s);
  if (bases.length < 2 || bases.length !== selectionCount(s))
    return { reason: 'Select at least two existing editable parts. Locked mission parts cannot be changed.' };
  const command =
    action === 'delete'
      ? { t: 'delete-parts' as const, bases }
      : { t: 'duplicate-parts' as const, bases, ids: bases.map(() => makeId()), ...groupDelta(bases, 24, 24) };
  const planned = planGroupAction(s.design, s.level, command, makeId);
  return planned.reason ? { reason: planned.reason } : { command };
}

export function groupActionModel(s: GroupActionState, status?: SaveStatus) {
  const duplicate = groupActionPlan(s, 'duplicate', status);
  const remove = groupActionPlan(s, 'delete', status);
  return {
    canDuplicate: !!duplicate.command,
    canDelete: !!remove.command,
    duplicateReason: duplicate.reason ?? 'Duplicate every selected part and its internal connections.',
    deleteReason: remove.reason ?? 'Delete every selected part and all of its connections.',
  };
}
