import type { EditorSharedPorts } from './shared-types';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { makeCanvas, retainedBounds } from './surfaces.js';
import { bindActive } from './document-capture.js';
import { renderDocument } from './document-raster.js';
import { renderLayers } from './layer-presentation.js';
import { renderOverlay } from './selection-preview.js';
import { activeLayer } from './document-state.js';
import { restore } from './document-restore.js';
import { scheduleView } from './viewport-render.js';
import { updateGuide } from './tool-palette.js';
import { projectRasterLayers } from '../../../public/paint/modules/raster-projection-surface.js';
import { projectSharedLayerMetadata } from '../engine/shared-layer-projection.js';

export function createSharedProjectionPorts(): Pick<EditorSharedPorts, 'apply' | 'replaceDocument' | 'updateLayers'> {
  return {
    apply(updates) {
      const projected = projectRasterLayers(
        model.layers,
        updates,
        surfaces.image.width,
        surfaces.image.height,
        makeCanvas,
        (canvas) => Boolean(retainedBounds(canvas)),
      );
      if (!projected.dirty) return;
      model.layers = projected.layers;
      bindActive();
      model.documentRevisions.advance();
      renderDocument(projected.dirty);
      renderLayers();
      renderOverlay();
    },
    replaceDocument(state) {
      const key = activeLayer()?.layerKey;
      const ids = new Map(model.layers.map((item) => [item.layerKey, item.id]));
      state.layers = state.layers.map((item) => ({ ...item, id: ids.get(item.layerKey) ?? item.id }));
      const active = state.layers.find((item) => item.layerKey === key) ?? state.layers.at(-1);
      if (!active) throw new Error('A shared document must contain an active layer.');
      state.activeId = active.id;
      const savedView = { zoom: view.zoom, viewX: view.viewX, viewY: view.viewY, fitMode: view.fitMode };
      restore(state);
      ({ zoom: view.zoom, viewX: view.viewX, viewY: view.viewY, fitMode: view.fitMode } = savedView);
      model.documentRevisions.advance();
      scheduleView();
    },
    updateLayers(metadata) {
      const next = projectSharedLayerMetadata(model.layers, metadata, recovery.blendModes);
      if (next === model.layers) return;
      model.layers = next;
      bindActive();
      model.documentRevisions.advance();
      renderDocument();
      renderLayers();
      renderOverlay();
      updateGuide();
    },
  };
}
