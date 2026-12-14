import type { EditorState } from './state.ts';
import { selectionCount } from './selection-state.ts';
import { contextToolsDismissed } from './context-tool-state.ts';
import { partActionModel } from './part-action-model.ts';
import { selectionActionModel } from './selection-action-model.ts';
import { readSaveStatus } from './save-status-state.ts';
import { readClipboard } from './clipboard-state.ts';
import { placementEditReason } from './placement-readiness.ts';
import { replayIsOpen } from './replay-presence.ts';

export type ContextToolAction = 'rotate-left' | 'rotate-right' | 'delete' | 'properties' | 'close';

export const contextGesture = (s: EditorState) =>
  s.activePointer !== null || !!s.touch.points.size || !!s.drag || !!s.pan || !!s.turning;

export function contextToolModel(s: EditorState) {
  if (
    !s.connected ||
    s.phase !== 'edit' ||
    s.running ||
    s.tool !== 'select' ||
    s.placement ||
    contextGesture(s) ||
    replayIsOpen(s) ||
    contextToolsDismissed(s)
  )
    return null;
  const count = selectionCount(s);
  if (!count || !s.design.parts.some((p) => p.id === s.selected)) return null;
  const status = readSaveStatus(s);
  const part = partActionModel(s, status);
  const selection = selectionActionModel(s, status, readClipboard(s).busy);
  return {
    count,
    showRotate: count === 1,
    rotate: part.canChange && !placementEditReason(s, status) && !readClipboard(s).busy,
    delete: selection.delete,
  };
}

export type ContextToolModel = NonNullable<ReturnType<typeof contextToolModel>>;
