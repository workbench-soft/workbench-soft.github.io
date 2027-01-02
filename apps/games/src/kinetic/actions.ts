import { canEditScene } from './scene-edit-guard.ts';
import type { EditorState } from './state.ts';
import { ROTATION_STEP } from '../shared/machine-mechanism-actions.ts';
import { isPart, WORLD, type Part } from '../shared/machine.ts';
import { samePose } from '../shared/machine-edit-base.ts';
import { updateFeedback } from './feedback-ui.ts';
import { locked, isLevel } from '../shared/machine-levels.ts';
import { canAddPart } from '../shared/machine-inventory.ts';
import { selectOnly, selectionCount } from './selection-state.ts';
import { translateSelection } from './group-translation.ts';
import { performGroupAction } from './group-actions.ts';
import { performArrangement } from './arrange-actions.ts';
import { localRoom } from './local-route.ts';
import { localVictoryAdvance } from './local-victory-advance.ts';
import { policyBlock } from './room-policy-state.ts';
import { workshopActionsCopy } from './workshop-actions-copy.ts';
import { constructionNotice } from './planar-placement-guard.ts';
import { clearCopyParts } from '../shared/machine-copy-placement.ts';
import { editNoticesCopy } from './edit-notices-copy.ts';

const bound = (v: number) => Math.max(-WORLD, Math.min(WORLD, v));

function sendPoseStep(s: EditorState, base: Part, part: Part) {
  if (!isPart(part)) {
    updateFeedback('notice', workshopActionsCopy().poseRange);
    return;
  }
  if (samePose(base, part)) {
    updateFeedback('notice', workshopActionsCopy().poseLimit);
    return;
  }
  const blocked = constructionNotice(s, [part]);
  if (blocked) return updateFeedback('notice', blocked);
  s.send({ t: 'edit', base, part });
}

export { place } from './placement-action.ts';
export function nudge(s: EditorState, x: number, y: number) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || (!x && !y)) return;
  if (selectionCount(s) > 1) return void translateSelection(s, x, y);
  const p = s.design.parts.find((item) => item.id === s.selected);
  if (p && !locked(p.id) && canEditScene(s)) {
    sendPoseStep(s, p, { ...p, x: bound(p.x + x), y: bound(p.y + y) });
  }
}

export function rotate(s: EditorState, direction: number) {
  if (!Number.isFinite(direction) || !direction) return;
  if (selectionCount(s) > 1) return void performArrangement(s, { t: 'rotate', angle: direction * ROTATION_STEP });
  const p = s.design.parts.find((item) => item.id === s.selected);
  if (p && !locked(p.id) && canEditScene(s)) {
    sendPoseStep(s, p, { ...p, a: p.a + direction * ROTATION_STEP });
  }
}
export function remove(s: EditorState) {
  if (selectionCount(s) > 1) return void performGroupAction(s, 'delete');
  if (s.selected && !locked(s.selected) && canEditScene(s)) s.send({ t: 'delete', id: s.selected });
}
export function duplicate(s: EditorState) {
  if (selectionCount(s) > 1) return void performGroupAction(s, 'duplicate');
  const p = s.design.parts.find((item) => item.id === s.selected);
  if (p && !locked(p.id) && canEditScene(s) && canAddPart(s.design.parts, s.level, p.kind)) {
    const copies = clearCopyParts(s.design, [{ ...p, id: crypto.randomUUID(), x: p.x + 24, y: p.y + 24 }]);
    const part = copies?.[0];
    if (!part) return updateFeedback('notice', editNoticesCopy().noFit);
    if (s.send({ t: 'put', part })) selectOnly(s, part.id);
  }
}

export function chooseLevel(s: EditorState, next: number, source?: 'victory') {
  // Start a free workshop from the main menu, never by replacing a mission.
  if (next === -1 || !isLevel(next) || next === s.level || s.member?.role === 'viewer') return false;
  const blocked = policyBlock(s, 'mission');
  if (blocked) {
    updateFeedback('notice', blocked);
    return false;
  }
  const message = workshopActionsCopy()[localRoom(s.room) ? 'newMissionLocal' : 'newMissionShared'];
  const advance = source === 'victory' && localVictoryAdvance(s, next);
  if (!s.connected || (!advance && !confirm(message))) return false;
  return s.send({ t: 'level', level: next });
}
