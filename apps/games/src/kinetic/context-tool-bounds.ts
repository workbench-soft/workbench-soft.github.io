import type { EditorState } from './state.ts';
import { selectionIds } from './selection-state.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';
import type { Part } from '../shared/machine.ts';
import { projectPoint } from './viewport-fit.ts';
import { rotationHandle } from './rotation-handle.ts';
import { ROTATION_TARGET_RADIUS } from './rotation-anchor.ts';
import { stretchHandles, STRETCH_TARGET_RADIUS } from './part-stretch-handle.ts';
import { overlaps, outset } from './context-tool-position.ts';
import type { Rectangle } from './visible-scene-centre.ts';

export function projectedPartBounds(s: EditorState, part: Part): Rectangle {
  const spec = shapedSpec(part);
  const c = Math.cos(part.a);
  const t = Math.sin(part.a);
  const depths = s.orbit ? [-Math.max(30, spec.w / 2), Math.max(13, spec.w / 2)] : [0];
  const points = [-spec.w / 2, spec.w / 2].flatMap((x) =>
    [-spec.h / 2, spec.h / 2].flatMap((y) =>
      depths.map((z) => {
        const p = projectPoint({ x: part.x + x * c - y * t, y: part.y + x * t + y * c }, s.orbit ? s : undefined, z);
        return { x: p.x * s.scale + s.ox, y: p.y * s.scale + s.oy };
      }),
    ),
  );
  return {
    left: Math.min(...points.map((p) => p.x)),
    right: Math.max(...points.map((p) => p.x)),
    top: Math.min(...points.map((p) => p.y)),
    bottom: Math.max(...points.map((p) => p.y)),
  };
}

const handle = (x: number, y: number, radius: number) => outset({ left: x, right: x, top: y, bottom: y }, radius);

export function selectedContextBounds(s: EditorState, area: Rectangle) {
  const parts = selectionIds(s).flatMap((id) => {
    const p = s.current.get(id);
    return p ? [projectedPartBounds(s, p)] : [];
  });
  if (!parts.some((p) => overlaps(p, area))) return;
  const anchor = outset(
    {
      left: Math.min(...parts.map((p) => p.left)),
      right: Math.max(...parts.map((p) => p.right)),
      top: Math.min(...parts.map((p) => p.top)),
      bottom: Math.max(...parts.map((p) => p.bottom)),
    },
    ROTATION_TARGET_RADIUS,
  );
  const rotation = rotationHandle(s);
  const handles = stretchHandles(s).map((p) => handle(p.x, p.y, STRETCH_TARGET_RADIUS));
  if (rotation) handles.push(handle(rotation.x, rotation.y, ROTATION_TARGET_RADIUS));
  return { anchor, handles };
}

export const contextBlockers = [
  '.editor-panel',
  '.canvas-top',
  '.canvas-top :is(button, select, input, summary, a)',
  '.transport',
  '.transport :is(button, select, input)',
  '.objective',
  '.objective :is(button, select, input, summary, a)',
  '#notice, #part-suggestions, #reset-mission',
  '#victory-panel > *',
  '#starter-hint-panel > *',
  '#empty-board-hint-panel > *',
  '#run-outcome-panel > *',
].join(', ');

export function contextBlockerBounds(s: EditorState) {
  const board = s.board.getBoundingClientRect();
  const rects = [...document.querySelectorAll(contextBlockers)]
    .filter((node) => node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden')
    .map((node) => {
      const r = node.getBoundingClientRect();
      return {
        left: r.left - board.left,
        right: r.right - board.left,
        top: r.top - board.top,
        bottom: r.bottom - board.top,
      };
    })
    .filter((r) => r.left < r.right && r.top < r.bottom);
  // Include overflowing controls but avoid duplicate/nested candidates in the placement solver.
  return rects.filter((r, index) => !rects.some((other, i) => i !== index && containsBlock(other, r, i < index)));
}

function containsBlock(outer: Rectangle, inner: Rectangle, earlier: boolean) {
  const contains =
    outer.left <= inner.left && outer.right >= inner.right && outer.top <= inner.top && outer.bottom >= inner.bottom;
  return (
    contains &&
    (earlier ||
      outer.left < inner.left ||
      outer.right > inner.right ||
      outer.top < inner.top ||
      outer.bottom > inner.bottom)
  );
}
