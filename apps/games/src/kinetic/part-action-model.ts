import { partEditCopy } from './part-edit-copy.ts';
import type { EditorState } from './state.ts';
import { locked } from '../shared/machine-levels.ts';
import { canAddPart } from '../shared/machine-inventory.ts';
import { selectionCount } from './selection-state.ts';
import { groupMoveAvailable } from './group-translation.ts';
import { groupActionModel } from './group-action-plan.ts';
import type { SaveStatus } from './save-status.ts';
import { placementEditReason } from './placement-readiness.ts';
import { placementDraft } from './placement-draft.ts';
import { canEditScene } from './scene-edit-guard.ts';

type ActionState = Pick<
  EditorState,
  'design' | 'level' | 'selected' | 'placement' | 'connected' | 'running' | 'member'
> &
  Partial<Pick<EditorState, 'phase' | 'revision' | 'selectedIds' | 'localSend'>>;

export function partActionModel(s: ActionState, status?: SaveStatus) {
  const p = s.design.parts.find((part) => part.id === s.selected);
  const editable = canEditScene(s);
  const group = selectionCount(s) > 1;
  const canChange = editable && !group && !!p && !locked(p.id);
  const canMove = editable && (group ? groupMoveAvailable(s) : canChange);
  const actions = group ? groupActionModel(s, status) : undefined;
  return {
    canPlace:
      !placementEditReason(s, status) &&
      !!s.placement &&
      !placementDraft(s).error &&
      canAddPart(s.design.parts, s.level, s.placement),
    canChange,
    canMove,
    moveNote:
      !group || canMove
        ? ''
        : s.member?.role === 'viewer'
          ? partEditCopy().viewOnly
          : s.connected && s.phase && s.phase !== 'edit'
            ? partEditCopy().resetGroup
            : partEditCopy().reconnectGroup,
    group,
    canDuplicate:
      editable && (actions ? actions.canDuplicate : canChange && !!p && canAddPart(s.design.parts, s.level, p.kind)),
    canDelete: editable && (actions ? actions.canDelete : canChange),
    duplicateNote: actions?.duplicateReason ?? '',
    deleteNote: actions?.deleteReason ?? '',
    x: p ? String(Math.round(p.x)) : '—',
    y: p ? String(Math.round(p.y)) : '—',
    angle: p ? Math.round((p.a * 180) / Math.PI) + '°' : '—',
  };
}

export type PartActionModel = ReturnType<typeof partActionModel>;
