import { BOARD_SHAPES, dragGeometry, shapePoints as corePoints, type BoardShape } from '@workbench-soft/drawing-core';
import { HEIGHT, WIDTH } from '../shared/canvas.ts';

/** Line, arrow, rectangle and circle, from the drawing tools Paint and Farnear share. */
export const SHAPES = BOARD_SHAPES;
export type Shape = BoardShape;

/** Keys held while dragging: Shift snaps a line to 45° and makes a square or a round circle, Alt draws from the centre. */
export type DragKeys = { snap?: boolean; centre?: boolean };

const toUnit = (p: { x: number; y: number }) => ({ x: p.x / WIDTH, y: p.y / HEIGHT });

/** The x, y grid pairs of a shape dragged from (x0, y0) to (x1, y1). A rectangle and a circle close on their first point. */
export function shapePoints(
  shape: Shape,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  keys: DragKeys = {},
): number[] {
  // The snap needs the same unit on both axes, so it runs on grid points before the shared geometry.
  const box = shape === 'rectangle' || shape === 'circle';
  const { from, to } = dragGeometry({ x: x0, y: y0 }, { x: x1, y: y1 }, !!keys.snap, !!keys.centre, box);
  return corePoints(shape, toUnit(from), toUnit(to), WIDTH / HEIGHT).flatMap((p) => [
    Math.round(p.x * WIDTH),
    Math.round(p.y * HEIGHT),
  ]);
}
