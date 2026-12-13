import type { EditorState } from './state.ts';
import { closeCompactPanels } from './panel-ui.ts';
import { fit } from './viewport.ts';
import { needsWorkbenchFit } from './workbench-bounds.ts';
import { updateFeedback } from './feedback-ui.ts';
import { editNoticesCopy } from './edit-notices-copy.ts';

export { sceneOutsideView } from './workbench-bounds.ts';

export function fitWorkbench(s: EditorState, selection = false, onlyIfNeeded = false) {
  const closed = closeCompactPanels(true);
  const reframe = () => {
    if (onlyIfNeeded && !closed && !needsWorkbenchFit(s, selection)) return;
    if (fit(s, selection)) updateFeedback('notice', editNoticesCopy().fitted);
  };
  // A short landscape sheet changes the actual canvas width when it closes.
  if (closed) requestAnimationFrame(() => requestAnimationFrame(reframe));
  else reframe();
}
