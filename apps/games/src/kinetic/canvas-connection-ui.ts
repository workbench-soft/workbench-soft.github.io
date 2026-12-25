import type { EditorState } from './state.ts';
import { canvasConnectionModel, type CanvasConnectionModel } from './canvas-connection-model.ts';
import { readSaveStatus } from './save-status-state.ts';
import { setTool } from './inspector.ts';
import { connectPart } from './connection-actions.ts';
import { connectionTargetNotice } from './connection-target-guidance.ts';
import { fitWorkbench } from './fit-workbench.ts';
import { updateFeedback } from './feedback-ui.ts';
import { connectionCopy } from './connection-copy.ts';

export function openCanvasConnection(s: EditorState, rendered: CanvasConnectionModel) {
  const current = canvasConnectionModel(s, readSaveStatus(s));
  if (!current.visible || rendered.sourceId !== current.sourceId || rendered.started !== current.started) return;
  if (current.reason) return updateFeedback('notice', current.reason);
  setTool(s, 'link', null, { resumeConnection: current.started });
  if (!current.started) connectPart(s, current.sourceId);
  else updateFeedback('notice', connectionCopy().chooseSecond + connectionTargetNotice(s));
  if (s.firstLink !== current.sourceId) return;
  fitWorkbench(s);
  s.board.focus({ preventScroll: true });
}
