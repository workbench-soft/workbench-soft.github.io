import { canEditScene } from './scene-edit-guard.ts';
import type { EditorState } from './state.ts';
import { defaultOrientation, ROTATION_STEP } from '../shared/machine-mechanism-actions.ts';
import { WORLD } from '../shared/machine.ts';
import { locked, isLevel } from '../shared/machine-levels.ts';
import { updateFeedback } from './feedback-ui.ts';
import { canAddPart } from '../shared/machine-inventory.ts';
import { placementSnap } from './placement-snap.ts';
import { selectOnly, selectionCount } from './selection-state.ts';
import { translateSelection } from './group-translation.ts';
import { performGroupAction } from './group-actions.ts';
import { localRoom } from './local-route.ts';
import { performArrangement } from './arrange-actions.ts';

const bound = (v: number) => Math.max(-WORLD, Math.min(WORLD, v));

export function place(s: EditorState, x: number, y: number) {
  if (!s.placement || !canEditScene(s) || !canAddPart(s.design.parts, s.level, s.placement)) return;
  const part = {
    id: crypto.randomUUID(),
    kind: s.placement,
    x,
    y,
    a: defaultOrientation(s.placement),
  };
  const snap = placementSnap(s, part);
  if (s.send({ t: 'put', part: { ...part, x: snap.x, y: snap.y } })) {
    selectOnly(s, part.id);
    if (snap.target) updateFeedback('notice', 'Mechanical spacing aligned. Connect the parts to engage them.');
  }
}
export function nudge(s: EditorState, x: number, y: number) {
  if (selectionCount(s) > 1) return void translateSelection(s, x, y);
  const p = s.design.parts.find((item) => item.id === s.selected);
  if (p && !locked(p.id) && canEditScene(s))
    s.send({ t: 'edit', base: p, part: { ...p, x: bound(p.x + x), y: bound(p.y + y) } });
}

export function rotate(s: EditorState, direction: number) {
  if (selectionCount(s) > 1) return void performArrangement(s, { t: 'rotate', angle: direction * ROTATION_STEP });
  const p = s.design.parts.find((item) => item.id === s.selected);
  if (p && !locked(p.id) && canEditScene(s))
    s.send({ t: 'edit', base: p, part: { ...p, a: p.a + direction * ROTATION_STEP } });
}
export function remove(s: EditorState) {
  if (selectionCount(s) > 1) return void performGroupAction(s, 'delete');
  if (s.selected && !locked(s.selected) && canEditScene(s)) s.send({ t: 'delete', id: s.selected });
}
export function duplicate(s: EditorState) {
  if (selectionCount(s) > 1) return void performGroupAction(s, 'duplicate');
  const p = s.design.parts.find((item) => item.id === s.selected);
  if (p && !locked(p.id) && canEditScene(s) && canAddPart(s.design.parts, s.level, p.kind)) {
    const part = { ...p, id: crypto.randomUUID(), x: p.x + 24, y: p.y + 24 };
    if (s.send({ t: 'put', part })) selectOnly(s, part.id);
  }
}

export function chooseLevel(s: EditorState, next: number) {
  if (!isLevel(next) || next === s.level || s.member?.role === 'viewer') return;
  const message = localRoom(s.room)
    ? 'Start a new mission in this local project? This replaces its current design. Earlier revisions remain recoverable.'
    : 'Start a new mission? This replaces the shared blueprint for everyone.';
  if (!s.connected || !confirm(message)) return;
  s.send({ t: 'level', level: next });
}
