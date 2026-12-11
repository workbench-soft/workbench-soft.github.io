import type { EditorState } from './state.ts';
import { placementPreview } from './placement-preview.ts';
import { placementUnchanged } from './placement-context.ts';
import { readSaveStatus } from './save-status-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { rememberPlacement, forgetPlacement } from './placement-confirmation.ts';
import { defaultPlacement } from './starter-ramp-placement.ts';
import { updatePlacement } from './placement-ui.ts';

export function place(s: EditorState, x: number, y: number, expected?: string, single = false): boolean {
  if (!placementUnchanged(s, expected)) {
    updateFeedback('notice', 'Placement changed. Review the current preview before placing.');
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
  updateFeedback(
    'notice',
    s.localSend ? 'Saving the placed part on this device…' : 'Waiting for the room to confirm placement…',
  );
  updatePlacement(s);
  return true;
}

export function placeAtCentre(s: EditorState, expected?: string, expectedSuggested?: boolean) {
  const { point, suggested } = defaultPlacement(s);
  if (expectedSuggested !== undefined && expectedSuggested !== suggested) {
    updatePlacement(s);
    updateFeedback('notice', 'Placement preview changed. Review it before confirming.');
    s.invalidate();
    return false;
  }
  return place(s, point.x, point.y, expected);
}
