import type { EditorGesture } from './types.js';
import { isDrawingGesture } from './gesture-kind.js';
import { drawing } from './state-drawing.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { applySelection, selectionFeatherRadius } from './selection-state.js';
import { restore } from './document-restore.js';
import { remember } from './document-reset.js';
import { renderLayers } from './layer-presentation.js';
import { activeLayer } from './document-state.js';
import { clearLayer } from './drawing-composite.js';
import { renderOverlay } from './selection-preview.js';
import { resizeViewport } from './viewport-navigation.js';
import { finishDrawingGesture } from '../engine/gesture-finalization.js';
import { selectionPath } from '../engine/drawing-paths.js';
import { gestureCommitRegion } from '../engine/drawing-gesture.js';

export function completeDrawGesture(g: EditorGesture, cancel: boolean) {
  if (!isDrawingGesture(g)) return;
  finishDrawingGesture(g, cancel, input.selections.has(g.kind), {
    applySelection(g) {
      applySelection(
        (c) => {
          selectionPath(c, g.kind, g.from ?? g.start, g.last, g.points);
          c.fillStyle = '#fff';
          c.fill();
        },
        g.mode,
        selectionFeatherRadius(),
      );
    },
    restore,
    remember,
    renderLayers,
    publish(g) {
      if (!g.documentBefore) throw new Error('Drawing requires an original document.');
      if (shared.sharedDocumentEdits.published(g.documentBefore)) return;
      const region = gestureCommitRegion(g, input.shapes.has(g.kind), surfaces.image.width, surfaces.image.height);
      drawing.publishRasterCommit(
        g.kind,
        g.documentBefore.layers.find((item) => item.id === model.activeId),
        activeLayer(),
        region,
      );
    },
    clearLayer,
    renderOverlay,
    resizeViewport,
  });
}
