import { planGroupAction, type DuplicateParts, type DeleteParts } from '../shared/machine-group-actions.ts';
import type { EditorState } from './state.ts';
import { selectedBases, groupDelta } from './group-translation.ts';
import { selectionCount, type SelectionState } from './selection-state.ts';
import { supportsGroupActions } from './revision-sync.ts';
import type { SaveStatus } from './save-status.ts';
import { groupActionCopy } from './group-action-copy.ts';
import { groupReasonText } from './group-reason.ts';

export type GroupAction = 'duplicate' | 'delete';
export type GroupActionState = SelectionState &
  Pick<EditorState, 'design' | 'level' | 'connected' | 'running' | 'member'> &
  Partial<Pick<EditorState, 'phase' | 'revision' | 'localSend'>>;
type Plan = { command: DuplicateParts | DeleteParts; reason?: never } | { command?: never; reason: string };

export function groupActionUnavailable(s: GroupActionState, status?: SaveStatus): string {
  const t = groupActionCopy();
  if (!s.connected) return s.localSend ? t.notReadyLocal : t.reconnect;
  if (s.running || s.phase !== 'edit') return t.reset;
  if (s.localSend) {
    if (status === 'local-saved' || status === 'local-conflict-saved') return '';
    return status === 'local-saving' ? t.localSaving : t.localRecover;
  }
  if (!s.member?.participantId) return t.membership;
  if (s.member.role === 'viewer') return t.viewer;
  if (!supportsGroupActions(s.revision)) return t.unsupported;
  if (status === 'error') return t.storageError;
  if (!status || status === 'loading') return t.storageLoading;
  if (status !== 'saved' && status !== 'conflict' && status !== 'rejected') return t.pending;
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
  if (bases.length < 2 || bases.length !== selectionCount(s)) return { reason: groupActionCopy().selectTwo };
  const command =
    action === 'delete'
      ? { t: 'delete-parts' as const, bases }
      : { t: 'duplicate-parts' as const, bases, ids: bases.map(() => makeId()), ...groupDelta(bases, 24, 24) };
  const planned = planGroupAction(s.design, s.level, command, makeId);
  return planned.reason ? { reason: groupReasonText(planned.reason, s.level) } : { command };
}

export function groupActionModel(s: GroupActionState, status?: SaveStatus) {
  const duplicate = groupActionPlan(s, 'duplicate', status);
  const remove = groupActionPlan(s, 'delete', status);
  const t = groupActionCopy();
  return {
    canDuplicate: !!duplicate.command,
    canDelete: !!remove.command,
    duplicateReason: duplicate.reason ?? t.duplicateHint,
    deleteReason: remove.reason ?? t.deleteHint,
  };
}
