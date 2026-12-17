import type { ResizeCorner } from '@workbench-soft/drawing-core';
import type { TransformSnapping } from './transform-snap-types.js';
import type { beginMaskGesture } from '../engine/inpaint-mask.js';
import type { TransformGesture as CoreTransform } from '../engine/transform-command-types.js';
import type { captureSelectionRaster } from '../engine/selection-resize.js';
import type { Axis, Bounds, Point, DocumentSnapshot } from './types.js';
import type { RetouchSession } from '../engine/retouch-stroke.js';

export type DrawingKind =
  | 'brush'
  | 'pencil'
  | 'eraser'
  | 'clone'
  | 'rect'
  | 'ellipse'
  | 'line'
  | 'arrow'
  | 'smudge'
  | 'spotHealing'
  | 'healing'
  | 'smoothing'
  | 'dodge'
  | 'burn';
export type SelectionKind = 'rectSelect' | 'ellipseSelect' | 'lasso';
export type GestureTracking = {
  pointerId?: number;
  axis?: Axis | null;
  lastEvent?: { clientX: number; clientY: number; pointerId: number };
  last?: Point;
  constrained?: boolean;
  pointerOffset?: Point;
};
export type PointerTracking = GestureTracking & { pointerId: number };
export type DrawingGesture = PointerTracking & {
  kind: DrawingKind | SelectionKind;
  start: Point;
  last: Point;
  from?: Point;
  to?: Point;
  points: Point[];
  mode: string;
  pressure: number;
  strength: number;
  width: number;
  color: string;
  opacity: number;
  feather: number;
  filled: boolean;
  documentBefore?: DocumentSnapshot;
  before?: HTMLCanvasElement;
  offset?: Point;
  retouch?: RetouchSession;
  commitRegion?: Bounds;
  dirtyRegion?: Bounds | null;
};
export type MaskGesture = ReturnType<typeof beginMaskGesture> & PointerTracking;
export type TransformGesture = CoreTransform<DocumentSnapshot> & GestureTracking & TransformSnapping;
export type ResizeGesture = PointerTracking &
  ReturnType<typeof captureSelectionRaster> & {
    kind: 'resize';
    start: Point;
    corner: ResizeCorner;
    bounds: Bounds;
    target: Bounds;
    documentBefore: DocumentSnapshot;
    sourceCanvas: HTMLCanvasElement;
  };
export type PanGesture = PointerTracking & { kind: 'pan'; x: number; y: number; start?: Point };
export type EditorGesture = DrawingGesture | MaskGesture | TransformGesture | ResizeGesture | PanGesture;
