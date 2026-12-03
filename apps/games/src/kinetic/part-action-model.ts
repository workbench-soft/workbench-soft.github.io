import type { EditorState } from './state.ts';
import { locked } from '../shared/machine-levels.ts';
import { canAddPart } from '../shared/machine-inventory.ts';

type ActionState = Pick<
  EditorState,
  'design' | 'level' | 'selected' | 'placement' | 'connected' | 'running' | 'member'
>;

export function partActionModel(s: ActionState) {
  const p = s.design.parts.find((part) => part.id === s.selected);
  const editable = s.connected && !s.running && s.member?.role !== 'viewer';
  const canChange = editable && !!p && !locked(p.id);
  return {
    canPlace: editable && !!s.placement && canAddPart(s.design.parts, s.level, s.placement),
    canChange,
    canDuplicate: canChange && !!p && canAddPart(s.design.parts, s.level, p.kind),
    x: p ? String(Math.round(p.x)) : '—',
    y: p ? String(Math.round(p.y)) : '—',
    angle: p ? Math.round((p.a * 180) / Math.PI) + '°' : '—',
  };
}

export type PartActionModel = ReturnType<typeof partActionModel>;
