import { locked } from '../shared/machine-levels.ts';
import { samePose } from '../shared/machine-edit-base.ts';
import type { EditorState } from './state.ts';
import { canEditScene } from './scene-edit-guard.ts';
import { selectionCount } from './selection-state.ts';
import { parsePose, poseSnapshot, type PoseValues, type PoseChanges } from './precise-model.ts';
import { preciseCopy } from './precise-copy.ts';

type State = Pick<
  EditorState,
  'design' | 'selected' | 'selectedIds' | 'connected' | 'running' | 'phase' | 'member' | 'send'
>;

export function applyPrecisePose(s: State, key: string, values: PoseValues, changes: PoseChanges, locale?: string) {
  const copy = preciseCopy(locale);
  const part = s.design.parts.find((p) => p.id === s.selected);
  if (!part || selectionCount(s) > 1 || locked(part.id) || !canEditScene(s)) return copy.blocked;
  if (poseSnapshot(part).key !== key) return copy.stale;
  const next = parsePose(part, values, changes);
  if (!next) return copy.invalid;
  if (samePose(part, next)) return copy.unchanged;
  return s.send({ t: 'edit', base: part, part: next }) ? copy.sent : copy.notSent;
}
