import type { MoveInput } from './input-types.js';
import type { Point, Axis, EditorGesture } from './types.js';
import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { point } from './viewport-navigation.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { renderOverlay } from './selection-preview.js';
import { moveTransform } from './transform-snap.js';
import { previewResize } from './selection-resize.js';
import { sampleSharedPresence } from './tool-palette.js';
import {
  directionalPoint as projectDirection,
  initializeDragModifiers as initializeGestureModifiers,
} from '../engine/gesture-modifiers.js';
import { snapDirection } from '@workbench-soft/drawing-core';
import { resizeMask } from './resize-corner.js';
import { routePointerMovement } from '../engine/pointer-movement.js';
import { strokeMask, previewMaskTransform } from '../engine/inpaint-mask.js';
import { drawGesture } from './drawing-move.js';
import { paintGesture } from './gesture-preview.js';
import { isMaskGesture } from './gesture-kind.js';
export { paintGesture } from './gesture-preview.js';

export function directionalPoint(g: { axis?: Axis | null }, p: Point, held: boolean, origin: Point) {
  return projectDirection(g, p, held, origin, snapDirection);
}

export function initializeDragModifiers(event: PointerEvent) {
  initializeGestureModifiers(input.gesture, event, point, refreshCloneIndicators);
}

export function move(event: MoveInput, deferred = false) {
  routePointerMovement<EditorGesture>(input.gesture, event, deferred, {
    point,
    direction: directionalPoint,
    pan: (dx, dy) => view.viewportMotion.drag(dx, dy),
    maskStroke(gesture, point) {
      if (isMaskGesture(gesture)) strokeMask(gesture, surfaces.layer, point);
    },
    maskTransform(gesture, point, event) {
      if (isMaskGesture(gesture)) previewMaskTransform(gesture, surfaces.mask, point, resizeMask, event);
    },
    overlay: renderOverlay,
    transform: moveTransform,
    resize: previewResize,
    paint: paintGesture,
    refreshIndicators: refreshCloneIndicators,
    draw: drawGesture,
  });
  if (input.gesture?.kind !== 'pan' && input.gesture?.last) sampleSharedPresence(input.gesture.last);
}
