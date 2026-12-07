import type { EditorState } from './state.ts';
import { closeCompactPanels } from './panel-ui.ts';
import { fit } from './viewport.ts';
import { sceneBounds, type Bounds } from './viewport-fit.ts';
import { updateFeedback } from './feedback-ui.ts';

export function sceneOutsideView(bounds: Bounds, view: Pick<EditorState, 'width' | 'height' | 'scale' | 'ox' | 'oy'>) {
  return (
    bounds.left * view.scale + view.ox < 0 ||
    bounds.top * view.scale + view.oy < 0 ||
    bounds.right * view.scale + view.ox > view.width ||
    bounds.bottom * view.scale + view.oy > view.height
  );
}

export function fitWorkbench(s: EditorState, selection = false, onlyIfNeeded = false) {
  const closed = closeCompactPanels(true);
  const reframe = () => {
    if (onlyIfNeeded && !closed) {
      const parts = [...s.current.values()];
      if (!parts.length || !sceneOutsideView(sceneBounds(parts, [], s.orbit ? s : undefined), s)) return;
    }
    if (fit(s, selection))
      updateFeedback('notice', 'Scene centered at minimum zoom. Pan to inspect distant parts.');
  };
  // A short landscape sheet changes the actual canvas width when it closes.
  if (closed) requestAnimationFrame(() => requestAnimationFrame(reframe));
  else reframe();
}
