import type { MoveInput } from './input-types.js';
import type { Point, EditorGesture } from './types.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { surfaces } from './state-surfaces.js';
import { activeLayer, canEdit } from './document-state.js';
import { beginSharedEdit } from './shared-access.js';
import { makeCanvas } from './surfaces.js';
import { prepareEdit, renderDocument, replaceActive } from './document-raster.js';
import { renderOverlay } from './selection-preview.js';
import { captureSelectionRaster, previewSelectionResize } from '../engine/selection-resize.js';
import { clearEditableText } from '../engine/text-lifecycle.js';
import { resizeGeometry } from '@workbench-soft/drawing-core';
import { isResizeCorner } from './resize-corner.js';

export function startResize(e: PointerEvent, p: Point, corner: string | undefined) {
  if (!input.selectionBounds || !canEdit() || !isResizeCorner(corner)) return;
  if (!beginSharedEdit()) return;
  const b = input.selectionBounds;
  const { pixels, stencil } = captureSelectionRaster(makeCanvas, activeLayer().canvas, surfaces.mask, b);
  const documentBefore = prepareEdit();
  clearEditableText(activeLayer(), replaceActive);
  input.gesture = {
    kind: 'resize',
    pointerId: e.pointerId,
    start: p,
    bounds: b,
    target: b,
    corner,
    pixels,
    stencil,
    documentBefore,
    sourceCanvas: originalLayerCanvas(documentBefore),
  };
  surfaces.stage.setPointerCapture(e.pointerId);
}

export function previewResize(g: EditorGesture, p: Point, e: MoveInput) {
  if (g.kind !== 'resize') return;
  const next = resizeGeometry(
    g.bounds,
    g.corner,
    { x: p.x - g.start.x, y: p.y - g.start.y },
    e.shiftKey,
    e.ctrlKey || e.metaKey,
  );
  const region = previewSelectionResize(model.ctx, surfaces.mc, g, next);
  g.target = next;
  renderDocument(region);
  renderOverlay();
}

function originalLayerCanvas(document: ReturnType<typeof prepareEdit>) {
  const original = document.layers.find((item) => item.id === model.activeId);
  if (!original) throw new Error('The selected layer is unavailable.');
  return original.canvas;
}
