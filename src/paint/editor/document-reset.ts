import { input } from './state-input.js';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { refreshHistory } from './project-open.js';
import { bindActive, markSaved, newLayer, refreshDirtyState } from './document-capture.js';
import { makeProjectId } from './document-state.js';
import { resetCloneState } from './document-restore.js';
import { updateGuide } from './tool-palette.js';
import { renderDocument } from './document-raster.js';
import { renderLayers } from './layer-presentation.js';
import { renderOverlay } from './selection-preview.js';
import { fit } from './viewport-navigation.js';
import { trimHistory } from '../engine/history-budget.js';
import { resetDocument, resizeDocumentSurfaces } from '../engine/document-lifecycle.js';
import type { DocumentSnapshot } from './types.js';
import type { DocumentV2Edit } from '../collaboration/document-v2-editor-types';

export function remember(before: DocumentSnapshot, edit?: DocumentV2Edit) {
  if (shared.sharedEditor?.active) {
    shared.sharedDocumentEdits.finish(before, edit);
    model.documentRevisions.advance();
    return;
  }
  if (!recovery.originalState) {
    recovery.originalState = before;
    recovery.recoveryView.update({ canReset: true });
  }
  model.documentRevisions.advance();
  model.history.remember(before, (states) =>
    trimHistory(states, model.layers, undefined, undefined, surfaces.rasterTransforms.retained),
  );
  refreshHistory();
  refreshDirtyState();
}

export function resetCanvas(w: number, h: number, prepared?: HTMLCanvasElement) {
  resetDocument(w, h, {
    resetRecovery() {
      recovery.autosave.reset();
      recovery.recoveryId = makeProjectId();
      recovery.originalState = null;
      recovery.projectName = 'Untitled';
      recovery.recoveryView.update({ canReset: false });
    },
    resetRevision: model.documentRevisions.reset,
    resize: resizeSurfaces,
    resetOpacity: model.opacityTransaction.reset,
    createBackground() {
      model.compositionCorrection = undefined;
      const layer = newLayer('Background', prepared ? 1 : w, prepared ? 1 : h);
      if (prepared) layer.canvas = prepared;
      model.layers = [layer];
      model.activeId = model.layers[0].id;
      bindActive();
    },
    clearSelection: clearSelectionState,
    resetClone: resetCloneState,
    updateGuide,
    resetHistory: model.history.reset,
    refreshHistory,
    markSaved,
    renderDocument,
    renderLayers,
    renderOverlay,
    fit,
  });
}

export function resizeSurfaces(w: number, h: number) {
  resizeDocumentSurfaces([surfaces.image, surfaces.overlay, surfaces.layer, surfaces.mask, surfaces.snapshot], w, h);
}

export function clearSelectionState() {
  input.selectionVersion++;
  input.selected = false;
  input.selectionBounds = null;
  input.smartSelectionLayer = null;
  input.smartPickedLayer = null;
  shared.sharedPresence?.setSelection(null);
}
