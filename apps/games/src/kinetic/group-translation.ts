import { WORLD, type Part } from '../shared/machine.ts';
import { locked } from '../shared/machine-levels.ts';
import { samePose } from '../shared/machine-edit-base.ts';
import type { EditorState } from './state.ts';
import { selectionIds, type SelectionState } from './selection-state.ts';
import { supportsGroupEdits } from './revision-sync.ts';
import { updateFeedback } from './feedback-ui.ts';
import { canEditScene } from './scene-edit-guard.ts';
import { groupActionCopy } from './group-action-copy.ts';
import { constructionNotice } from './planar-placement-guard.ts';

type GroupState = SelectionState &
  Pick<EditorState, 'design' | 'connected' | 'running' | 'member'> &
  Partial<Pick<EditorState, 'phase' | 'revision' | 'localSend'>>;

export function selectedBases(s: GroupState): Part[] {
  const ids = selectionIds(s);
  const current = new Map(s.design.parts.map((part) => [part.id, part]));
  const parts = ids.map((id) => current.get(id));
  return parts.every((part): part is Part => !!part && !locked(part.id)) ? parts.map((part) => ({ ...part })) : [];
}

export function groupMoveAvailable(s: GroupState): boolean {
  return (
    canEditScene(s) &&
    s.phase === 'edit' &&
    (!!s.localSend || (!!s.member && supportsGroupEdits(s.revision))) &&
    selectedBases(s).length > 0
  );
}

export function groupDelta(bases: readonly Part[], dx: number, dy: number) {
  if (!bases.length || !Number.isFinite(dx) || !Number.isFinite(dy)) return { dx: 0, dy: 0 };
  return {
    dx: Math.max(...bases.map((p) => -WORLD - p.x), Math.min(dx, ...bases.map((p) => WORLD - p.x))),
    dy: Math.max(...bases.map((p) => -WORLD - p.y), Math.min(dy, ...bases.map((p) => WORLD - p.y))),
  };
}

export function unchangedBases(s: Pick<EditorState, 'design'>, bases: readonly Part[]) {
  return bases.every((base) => s.design.parts.some((part) => samePose(part, base)));
}

export function translateSelection(s: EditorState, dx: number, dy: number): boolean {
  if (!groupMoveAvailable(s)) {
    updateFeedback('notice', groupActionCopy().moveUnavailable);
    return false;
  }
  const bases = selectedBases(s);
  const delta = groupDelta(bases, dx, dy);
  if (!delta.dx && !delta.dy) return false;
  const moving = bases.map((part) => ({ ...part, x: part.x + delta.dx, y: part.y + delta.dy }));
  const blocked = constructionNotice(s, moving);
  if (blocked) {
    updateFeedback('notice', blocked);
    return false;
  }
  return s.send({ t: 'translate-parts', bases, ...delta });
}
