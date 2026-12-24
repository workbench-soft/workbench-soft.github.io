import type { EditorState } from './state.ts';
import { placementPreview } from './placement-preview.ts';
import { placementUnchanged } from './placement-context.ts';
import { readSaveStatus } from './save-status-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { rememberPlacement, forgetPlacement } from './placement-confirmation.ts';
import { spatialController } from './spatial/mode.ts';
import { defaultPlacement } from './starter-ramp-placement.ts';
import { updatePlacement } from './placement-ui.ts';
import { placementTextCopy } from './placement-text-copy.ts';

export function place(s: EditorState, x: number, y: number, expected?: string, single = false): boolean {
  if (!placementUnchanged(s, expected)) {
    updateFeedback('notice', placementTextCopy().changed);
    return false;
  }
  s.ghost = { x, y };
  s.invalidate();
  const preview = placementPreview(s, { x, y }, readSaveStatus(s));
  if (!preview.valid || !preview.part) {
    updateFeedback('notice', preview.reason);
    updatePlacement(s);
    return false;
  }
  const part = { ...preview.part, id: crypto.randomUUID() };
  rememberPlacement(s, part, single);
  if (!s.send({ t: 'put', part })) {
    forgetPlacement(s);
    updatePlacement(s);
    return false;
  }
  updateFeedback('notice', s.localSend ? placementTextCopy().savingLocal : placementTextCopy().waitingRoom);
  updatePlacement(s);
  return true;
}

export function placeAtCentre(s: EditorState, expected?: string, expectedSuggested?: boolean) {
  const drawn = spatialController(s)?.finishDrawing(s);
  if (drawn !== undefined) return drawn;
  const { point, suggested } = defaultPlacement(s);
  if (expectedSuggested !== undefined && expectedSuggested !== suggested) {
    updatePlacement(s);
    updateFeedback('notice', placementTextCopy().previewChanged);
    s.invalidate();
    return false;
  }
  return place(s, point.x, point.y, expected);
}
