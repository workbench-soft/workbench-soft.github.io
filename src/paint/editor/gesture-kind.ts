import type { DrawingGesture, DrawingKind, EditorGesture, MaskGesture, SelectionKind } from './gesture-types.js';

const drawingKinds = new Set<string>([
  'brush',
  'pencil',
  'eraser',
  'clone',
  'smudge',
  'spotHealing',
  'healing',
  'smoothing',
  'dodge',
  'burn',
  'rect',
  'ellipse',
  'line',
  'arrow',
  'rectSelect',
  'ellipseSelect',
  'lasso',
]);

export function isDrawingKind(kind: string): kind is DrawingKind | SelectionKind {
  return drawingKinds.has(kind);
}

export function isDrawingGesture(gesture: EditorGesture): gesture is DrawingGesture {
  return isDrawingKind(gesture.kind);
}

export function isMaskGesture(gesture: EditorGesture): gesture is MaskGesture {
  return gesture.kind === 'inpaintBrush' || gesture.kind === 'inpaintMaskTransform';
}

export function hasPointerId<G extends { pointerId?: number }>(gesture: G): gesture is G & { pointerId: number } {
  return typeof gesture.pointerId === 'number';
}
