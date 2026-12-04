import type { EditorState } from './state.ts';
import { marqueeBounds, marqueeSelection, type Point } from './marquee-geometry.ts';
import { replaceSelection, selectionIds } from './selection-state.ts';
import { locked } from '../shared/machine-levels.ts';

type Marquee = { start: Point; end: Point; original: string[]; additive: boolean };
const marquees = new WeakMap<EditorState, Marquee>();
function point(s: EditorState, e: { clientX: number; clientY: number }): Point {
  const rect = s.board.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

export function beginMarquee(s: EditorState, e: PointerEvent) {
  const start = point(s, e);
  marquees.set(s, { start, end: start, original: selectionIds(s), additive: e.shiftKey });
}

export function moveMarquee(s: EditorState, e: PointerEvent): boolean {
  const marquee = marquees.get(s);
  if (!marquee) return false;
  marquee.end = point(s, e);
  return true;
}

export function finishMarquee(s: EditorState, commit: boolean): boolean {
  const marquee = marquees.get(s);
  if (!marquee) return false;
  marquees.delete(s);
  if (!commit) return true;
  const { start, end, additive, original } = marquee;
  const dragged = Math.hypot(end.x - start.x, end.y - start.y) >= 4;
  if (!dragged && additive) return true;
  const existing = new Set(s.design.parts.map((part) => part.id));
  const ids = dragged
    ? marqueeSelection([...s.current.values()], marqueeBounds(start, end), {
        ...s,
        orbit: s.orbit ? s : undefined,
      })
    : [];
  const next = additive ? [...original.filter((id) => !locked(id)), ...ids] : ids;
  replaceSelection(
    s,
    next.filter((id) => existing.has(id)),
  );
  s.firstLink = '';
  return true;
}

export function paintMarquee(s: EditorState) {
  const marquee = marquees.get(s);
  if (!marquee) return;
  const box = marqueeBounds(marquee.start, marquee.end);
  s.g.save();
  s.g.fillStyle = '#a9f3ba22';
  s.g.strokeStyle = '#a9f3ba';
  s.g.lineWidth = 1.5;
  s.g.setLineDash([5, 4]);
  s.g.fillRect(box.left, box.top, box.right - box.left, box.bottom - box.top);
  s.g.strokeRect(box.left, box.top, box.right - box.left, box.bottom - box.top);
  s.g.restore();
}
