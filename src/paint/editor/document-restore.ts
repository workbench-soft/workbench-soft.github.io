import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { clearSelectionState, resizeSurfaces } from './document-reset.js';
import { bindActive, documentState, refreshDirtyState } from './document-capture.js';
import { updateGuide } from './tool-palette.js';
import { publishCorrectionDisplay, renderDocument, settleOpacity } from './document-raster.js';
import { renderLayers } from './layer-presentation.js';
import { activeLayer } from './document-state.js';
import { renderOverlay } from './selection-preview.js';
import { fit } from './viewport-navigation.js';
import { clearMask } from './selection-state.js';
import { refreshHistory } from './project-open.js';
import { restoreDocument } from '../engine/document-lifecycle.js';
import type { DocumentSnapshot } from './types.js';

export function resetCloneState() {
  input.sources = {};
  input.sampling = false;
}

export function restore(state: DocumentSnapshot, prepared?: HTMLCanvasElement) {
  const { width, height } = surfaces.image;
  const layer = model.layers?.find((item) => item.id === model.activeId)?.layerKey;
  restoreDocument(state, {
    size: () => surfaces.image,
    resize: resizeSurfaces,
    clearSelection: clearSelectionState,
    clearPickedObject() {
      input.smartPickedLayer = null;
    },
    restoreRevision: model.documentRevisions.restore,
    replaceLayers(next) {
      model.compositionCorrection = state.compositionCorrection;
      model.layers = next;
    },
    restoreTextBounds(item) {
      if (item.text) surfaces.textBounds.remember(item.canvas, item.text);
      surfaces.layerBounds.invalidate(item.canvas);
    },
    activate(id) {
      model.activeId = id;
      bindActive();
    },
    resetClone() {
      // Undo and a cancelled stroke keep the picked source on the same layer.
      if (width !== state.width || height !== state.height || layer !== activeLayer().layerKey) resetCloneState();
    },
    updateGuide,
    renderDocument: prepared ? () => publishCorrectionDisplay(prepared) : renderDocument,
    renderLayers,
    refreshTransform() {
      if (input.tool === 'transform') input.transformBounds = surfaces.layerBounds.get(activeLayer().canvas) ?? null;
    },
    renderOverlay,
    fit,
    refreshDirtyState,
  });
}

export function undo() {
  if (input.gesture || model.loadingProject || shared.sharedHold) return;
  if (shared.sharedEditor?.active) return shared.sharedEditor.commands?.undo();
  settleOpacity();
  const change = model.history.undo(documentState);
  if (!change) return;
  restore(change.state);
  if (change.clearMask) clearMask();
  refreshHistory();
}

export function redo() {
  if (input.gesture || model.loadingProject || shared.sharedHold) return;
  if (shared.sharedEditor?.active) return shared.sharedEditor.commands?.redo();
  settleOpacity();
  const change = model.history.redo(documentState);
  if (!change) return;
  restore(change.state);
  if (change.clearMask) clearMask();
  refreshHistory();
}
