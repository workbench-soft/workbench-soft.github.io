import type { EditorState } from './state.ts';
import { pointerTool } from './tool-cursor.ts';

type ArrowState = Pick<EditorState, 'tool' | 'activePointer' | 'ox' | 'oy' | 'velocity' | 'invalidate'> & {
  heldTool?: EditorState['heldTool'];
  touch: Pick<EditorState['touch'], 'points'>;
};
type ArrowEvent = Pick<KeyboardEvent, 'key' | 'shiftKey' | 'repeat' | 'preventDefault'>;

export function handleArrowShortcut(
  s: ArrowState,
  event: ArrowEvent,
  moveSelection: (x: number, y: number) => void,
): boolean {
  const x = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
  const y = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
  if (!x && !y) return false;

  event.preventDefault();
  if (s.heldTool === 'orbit') return true;
  if (pointerTool(s) === 'pan') {
    if (s.activePointer !== null || s.touch.points.size) return true;
    const distance = event.shiftKey ? 12 : 48;
    s.velocity = { x: 0, y: 0 };
    s.ox -= x * distance;
    s.oy -= y * distance;
    s.invalidate();
  } else if (!event.repeat) {
    const distance = event.shiftKey ? 1 : 10;
    moveSelection(x * distance, y * distance);
  }
  return true;
}
