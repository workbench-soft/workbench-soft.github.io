import type { Part } from '../../shared/machine.ts';
import { samePose } from '../../shared/machine-edit-base.ts';
import { locked } from '../../shared/machine-levels.ts';
import { updateFeedback } from '../feedback-ui.ts';
import { preciseCopy } from '../precise-copy.ts';
import { preciseSaveReason } from '../precise-submit.ts';
import { readSaveStatus } from '../save-status-state.ts';
import { canEditScene } from '../scene-edit-guard.ts';
import { selectionCount } from '../selection-state.ts';
import type { EditorState } from '../state.ts';
import { commitPose } from './commit.ts';
import type { Pose } from './inspector-fields.ts';
import { partQuat } from './types.ts';

export function applySpatialPose(s: EditorState, base: Part, next: Pose, locale?: string): boolean {
  const copy = preciseCopy(locale);
  const current = s.design.parts.find((p) => p.id === s.selected);
  if (!current || selectionCount(s) !== 1 || locked(current.id) || !canEditScene(s)) {
    updateFeedback('notice', copy.blocked);
    return false;
  }
  if (current.id !== base.id || !samePose(current, base)) {
    updateFeedback('notice', copy.stale);
    return false;
  }
  const blocked = preciseSaveReason(s, readSaveStatus(s), locale);
  if (blocked) {
    updateFeedback('notice', blocked);
    return false;
  }
  const { x, y, z, q } = next;
  return commitPose(s, current, { ...current, x, y, z, q: partQuat(q), a: 0 });
}
