import { drawing } from './state-drawing.js';
import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { directionalPoint } from './pointer-move.js';
import { paintGesture } from './gesture-preview.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { clearLayer, freehandStroke } from './drawing-composite.js';
import { moveDrawingGesture } from '../engine/drawing-movement.js';
import { shape } from '../engine/drawing-paths.js';
import { dragGeometry, shapePoints } from '@workbench-soft/drawing-core';
import { isDrawingGesture } from './gesture-kind.js';
import { assertCloneOffset } from './clone-offset.js';
import type { EditorGesture, Point, ClientPoint } from './types.js';
import type { MoveInput } from './input-types.js';
import type { DrawingGesture } from './gesture-types.js';

export function drawGesture(
  g: EditorGesture,
  p: Point,
  event: MoveInput,
  previous: ClientPoint | undefined,
  pressure: number,
  deferred: boolean,
) {
  if (!isDrawingGesture(g)) return;
  moveDrawingGesture<DrawingGesture>(g, p, event, previous, pressure, deferred, {
    width: surfaces.image.width,
    height: surfaces.image.height,
    isShape: (kind) => input.shapes.has(kind),
    isSelection: (kind) => input.selections.has(kind),
    direction: (point, held, origin) => directionalPoint(g, point, held, origin),
    geometry: dragGeometry,
    drawShape(gesture, point) {
      clearLayer();
      shape(
        surfaces.lc,
        gesture.kind,
        gesture.from ?? gesture.start,
        point,
        gesture,
        surfaces.layer.width,
        surfaces.layer.height,
        shapePoints,
      );
    },
    cloneLine(a, b, gesture) {
      assertCloneOffset(gesture);
      drawing.cloneLine(a, b, gesture);
    },
    freehandStroke,
    paint: paintGesture,
    refreshIndicators: refreshCloneIndicators,
  });
}
