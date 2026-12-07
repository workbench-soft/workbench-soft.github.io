import { getLevel } from '../shared/machine-levels.ts';
import { isSelected } from './selection-state.ts';
import type { EditorState } from './state.ts';
import { sceneBounds, type Bounds } from './viewport-fit.ts';

type Scene = Pick<EditorState, 'current' | 'selected' | 'selectedIds' | 'level' | 'orbit' | 'yaw' | 'pitch'>;
type View = Pick<EditorState, 'width' | 'height' | 'scale' | 'ox' | 'oy'>;

export function workbenchBounds(s: Scene, selection = false, includeEmptyContext = true) {
  const parts = [...s.current.values()].filter((part) => !selection || isSelected(s, part.id));
  const goals = selection ? [] : (getLevel(s.level)?.goals ?? []);
  if (!parts.length && !goals.length && (selection || !includeEmptyContext)) return;
  return sceneBounds(parts, goals, s.orbit ? s : undefined);
}

export function sceneOutsideView(bounds: Bounds, view: View) {
  return (
    bounds.left * view.scale + view.ox < 0 ||
    bounds.top * view.scale + view.oy < 0 ||
    bounds.right * view.scale + view.ox > view.width ||
    bounds.bottom * view.scale + view.oy > view.height
  );
}

export function needsWorkbenchFit(s: Scene & View, selection = false) {
  const bounds = workbenchBounds(s, selection, false);
  return !!bounds && sceneOutsideView(bounds, s);
}
