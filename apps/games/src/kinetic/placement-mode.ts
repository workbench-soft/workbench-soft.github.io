import type { EditorState } from './state.ts';
import { tutorialLibrary } from './tutorial-library.ts';

type Workshop = Pick<EditorState, 'room' | 'level'>;
const single = new WeakSet<Workshop>();

export function repeatPlacement(s: Workshop) {
  return s.level !== -1 || tutorialLibrary.peek()?.room === s.room || !single.has(s);
}

export function setRepeatPlacement(s: Workshop, repeat: boolean) {
  if (repeat) single.delete(s);
  else single.add(s);
}
