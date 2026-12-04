import { changeClipboard, type ClipboardState } from './clipboard-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import type { EditorState } from './state.ts';

export function selectionFeedback(s: EditorState, message: string, patch: Partial<ClipboardState> = {}) {
  changeClipboard(s, { ...patch, message });
  updateFeedback('notice', message);
}
