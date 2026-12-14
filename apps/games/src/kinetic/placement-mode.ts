import type { EditorState } from './state.ts';

type Workshop = Pick<EditorState, 'room' | 'level'>;
const repeating = new WeakSet<Workshop>();

export function repeatPlacement(s: Workshop) {
  return s.level === -1 && repeating.has(s);
}

export function setRepeatPlacement(s: Workshop, repeat: boolean) {
  if (repeat) repeating.add(s);
  else repeating.delete(s);
}
