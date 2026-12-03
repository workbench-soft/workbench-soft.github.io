import type { EditorState } from './state.ts';
import { bindGridSnap } from './grid-snap-ui.ts';

export function bindControls(s: EditorState) {
  bindGridSnap(s);
}
