import type { EditorState } from './state.ts';
import { locked } from '../shared/machine-levels.ts';
import { canAddPart } from '../shared/machine-inventory.ts';
import { selectionCount } from './selection-state.ts';
import { groupMoveAvailable } from './group-translation.ts';

type ActionState = Pick<
  EditorState,
  'design' | 'level' | 'selected' | 'placement' | 'connected' | 'running' | 'member'
> &
  Partial<Pick<EditorState, 'phase' | 'revision' | 'selectedIds' | 'localSend'>>;

export function partActionModel(s: ActionState) {
  const p = s.design.parts.find((part) => part.id === s.selected);
  const editable = s.connected && !s.running && s.member?.role !== 'viewer';
  const group = selectionCount(s) > 1;
  const canChange = editable && !group && !!p && !locked(p.id);
  const canMove = group ? groupMoveAvailable(s) : canChange;
  return {
    canPlace: editable && !!s.placement && canAddPart(s.design.parts, s.level, s.placement),
    canChange,
    canMove,
    moveNote:
      !group || canMove
        ? ''
        : s.member?.role === 'viewer'
          ? 'View-only selection.'
          : s.connected && s.phase && s.phase !== 'edit'
            ? 'Reset the simulation to move this group.'
            : 'Reconnect to an editable room to move this group.',
    group,
    canDuplicate: canChange && !!p && canAddPart(s.design.parts, s.level, p.kind),
    x: p ? String(Math.round(p.x)) : '—',
    y: p ? String(Math.round(p.y)) : '—',
    angle: p ? Math.round((p.a * 180) / Math.PI) + '°' : '—',
  };
}

export type PartActionModel = ReturnType<typeof partActionModel>;
