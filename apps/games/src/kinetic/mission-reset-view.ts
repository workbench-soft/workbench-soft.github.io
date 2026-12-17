import type { EditorState } from './state.ts';
import { setTool } from './inspector.ts';
import { selectOnly } from './selection-state.ts';
import { resetView } from './viewport.ts';
import { setOrbitProjection } from './view-rotation-drag.ts';
import { saveView } from './view-storage.ts';
import { resetSpatialView } from './spatial/session.ts';
import { updateFeedback } from './feedback-ui.ts';
import { missionResetCopy } from './mission-reset-copy.ts';

export function finishMissionReset(s: EditorState) {
  selectOnly(s, '');
  setTool(s, 'select');
  if (s.design.space === 'spatial') {
    resetSpatialView(s);
    void import('./spatial/view-menu.ts').then(({ syncSpatialViewMenu }) => syncSpatialViewMenu(s));
  } else {
    setOrbitProjection(s, false);
    resetView(s);
    saveView(s);
  }
  s.invalidate();
  updateFeedback('notice', missionResetCopy().done);
}
