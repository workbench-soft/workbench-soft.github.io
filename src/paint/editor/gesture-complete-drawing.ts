import type { EditorGesture } from './types.js';
import { isDrawingGesture } from './gesture-kind.js';
import { input } from './state-input.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { applySelection, selectionFeatherRadius } from './selection-state.js';
import { toolValue } from './tool-settings.js';
import { restore } from './document-restore.js';
import { remember } from './document-reset.js';
import { renderLayers } from './layer-presentation.js';
import { clearLayer } from './drawing-composite.js';
import { renderOverlay } from './selection-preview.js';
import { resizeViewport } from './viewport-navigation.js';
import { finishDrawingGesture } from '../engine/gesture-finalization.js';
import { selectionPath } from '../engine/drawing-paths.js';
import { gestureCommitRegion } from '../engine/drawing-gesture.js';
import { publishRasterGesture } from './shared-raster-gesture.js';
import { isRetouchKind } from '../engine/retouch-stroke.js';
import { unionRegion } from '../engine/dirty-region.js';
import { renderDocument } from './document-raster.js';

export function completeDrawGesture(g: EditorGesture, cancel: boolean) {
  if (!isDrawingGesture(g)) return;
  if (!cancel && isRetouchKind(g.kind)) {
    const region = g.retouch?.finish() ?? null;
    if (region) {
      g.commitRegion = unionRegion(g.commitRegion, region);
      renderDocument(region);
    }
    if (g.kind === 'healing' && input.source) input.source.offset = toolValue('aligned') ? g.offset : undefined;
  }
  finishDrawingGesture(g, cancel || (isRetouchKind(g.kind) && !g.commitRegion), input.selections.has(g.kind), {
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
      publishRasterGesture(g.kind, g.documentBefore, region);
    },
    clearLayer,
    renderOverlay,
    resizeViewport,
  });
}
