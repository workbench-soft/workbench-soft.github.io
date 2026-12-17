import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { renderOverlay } from './selection-preview.js';
import { composite } from './drawing-composite.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { renderDrawingPreview } from '../engine/gesture-preview.js';
import { previewMaskStroke } from '../engine/inpaint-mask.js';
import { isDrawingGesture } from './gesture-kind.js';
import { isRetouchKind } from '../engine/retouch-stroke.js';
import type { EditorGesture } from './types.js';

export function paintGesture(gesture: EditorGesture) {
  if (gesture.kind === 'inpaintBrush') {
    previewMaskStroke(gesture, surfaces.mask, surfaces.layer);
    renderOverlay();
    return;
  }
  if (!isDrawingGesture(gesture)) return;
  if (isRetouchKind(gesture.kind)) {
    renderOverlay();
    refreshCloneIndicators();
    return;
  }
  renderDrawingPreview(gesture, {
    zoom: view.zoom,
    overlay: surfaces.oc,
    renderOverlay,
    isSelection: (kind) => input.selections.has(kind),
    isShape: (kind) => input.shapes.has(kind),
    composite,
    refreshIndicators: refreshCloneIndicators,
  });
}
