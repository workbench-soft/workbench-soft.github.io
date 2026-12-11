import type { EditorState } from './state.ts';
import type { Part } from '../shared/machine.ts';
import { locked } from '../shared/machine-levels.ts';
import { partLength, stretchAxis } from '../shared/machine-part-shape.ts';
import { canEditScene } from './scene-edit-guard.ts';
import { selectionCount } from './selection-state.ts';
import { projectPoint } from './viewport-fit.ts';

type Point = { x: number; y: number };
export type StretchHandle = { end: -1 | 1; world: Point; x: number; y: number };
/** Screen radius, in CSS px, that grabs a stretch handle. */
export const STRETCH_TARGET_RADIUS = 14;

/** Unit vector of the part's stretch axis in world space. */
export function stretchDirection(part: Pick<Part, 'kind' | 'a'>): Point {
  const c = Math.cos(part.a);
  const sine = Math.sin(part.a);
  return stretchAxis(part.kind) === 'h' ? { x: -sine, y: c } : { x: c, y: sine };
}

/** The selected part when the editor lets the person stretch it. */
export function stretchTarget(s: EditorState): Part | undefined {
  if (s.tool !== 'select' || s.placement || selectionCount(s) !== 1 || !canEditScene(s)) return undefined;
  const part = s.current.get(s.selected) ?? s.design.parts.find((item) => item.id === s.selected);
  if (!part || locked(part.id) || !stretchAxis(part.kind)) return undefined;
  return part;
}

export function partEnds(part: Part): [Point, Point] {
  const half = (partLength(part) ?? 0) / 2;
  const dir = stretchDirection(part);
  return [
    { x: part.x - dir.x * half, y: part.y - dir.y * half },
    { x: part.x + dir.x * half, y: part.y + dir.y * half },
  ];
}

export function stretchHandles(s: EditorState): StretchHandle[] {
  const part = stretchTarget(s);
  if (!part) return [];
  return partEnds(part).map((world, index) => {
    const screen = projectPoint(world, s.orbit ? s : undefined);
    return { end: index === 0 ? -1 : 1, world, x: screen.x * s.scale + s.ox, y: screen.y * s.scale + s.oy };
  });
}

export function paintStretchHandles(s: EditorState) {
  const handles = stretchHandles(s);
  if (!handles.length) return;
  const g = s.g;
  g.save();
  g.setLineDash([]);
  g.lineWidth = 2;
  g.strokeStyle = '#a9f3ba';
  g.fillStyle = '#142334';
  for (const handle of handles) {
    g.beginPath();
    g.rect(handle.x - 6, handle.y - 6, 12, 12);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(handle.x - 3, handle.y);
    g.lineTo(handle.x + 3, handle.y);
    g.stroke();
  }
  g.restore();
}
