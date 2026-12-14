import type { EditorState } from './state.ts';
import { tutorialLibrary } from './tutorial-library.ts';

type Workshop = Pick<EditorState, 'room' | 'level'>;
const repeating = new WeakSet<Workshop>();

export function repeatPlacement(s: Workshop) {
  return tutorialLibrary.peek()?.room === s.room || (s.level === -1 && repeating.has(s));
}

export function setRepeatPlacement(s: Workshop, repeat: boolean) {
  if (repeat) repeating.add(s);
  else repeating.delete(s);
}
