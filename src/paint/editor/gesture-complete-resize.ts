import type { EditorGesture } from './types.js';
import { model } from './state-model.js';
import { surfaces } from './state-surfaces.js';
import { restore } from './document-restore.js';
import { remember } from './document-reset.js';
import { renderLayers } from './layer-presentation.js';
import { updateSelectionBounds } from './selection-state.js';
import { renderDocument } from './document-raster.js';
import { renderOverlay } from './selection-preview.js';
import { resizeViewport } from './viewport-navigation.js';
import { completeSelectionResize } from '../engine/selection-gesture-completion.js';

export function completeResizeGesture(g: EditorGesture, cancel: boolean) {
  if (g.kind !== 'resize') return;
  completeSelectionResize(g, cancel, {
    restore,
    restoreMask(g) {
      surfaces.mc.clearRect(0, 0, surfaces.mask.width, surfaces.mask.height);
      surfaces.mc.drawImage(g.stencil, g.bounds.x, g.bounds.y);
    },
    markResize: (state) => model.resizeHistory.add(state),
    remember,
    layers: renderLayers,
    updateBounds: updateSelectionBounds,
    render: renderDocument,
    overlay: renderOverlay,
    resize: resizeViewport,
  });
}
