import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { allowSharedTool, beginSharedEdit } from './shared-access.js';
import { applySelection, clearMask, updateSelectionBounds } from './selection-state.js';
import { say } from './tool-settings.js';
import { activeLayer, canEdit } from './document-state.js';
import { prepareEdit, renderDocument, replaceActive, settleOpacity } from './document-raster.js';
import { remember } from './document-reset.js';
import { renderLayers } from './layer-presentation.js';
import { finishSmart } from './smart-selection.js';
import { renderOverlay } from './selection-preview.js';
import { clearEditableText } from '../engine/text-lifecycle.js';
import { eraseSelectedPixels, invertSelectionPixels } from '../engine/selection-lifecycle.js';

export function deleteSelection() {
  if (!allowSharedTool('rectSelect')) return;
  if (input.tool === 'inpaint') {
    clearMask();
    return;
  }
  if (input.gesture || !input.selected) {
    say('Select an area before deleting.');
    return;
  }
  if (!canEdit() || model.loadingProject) {
    say('Select a visible, unlocked layer to edit.');
    return;
  }
  settleOpacity();
  if (!beginSharedEdit()) return;
  const before = prepareEdit();
  clearEditableText(activeLayer(), replaceActive);
  eraseSelectedPixels(model.ctx, surfaces.mask);
  remember(before);
  renderDocument();
  renderLayers();
  say('Selected pixels deleted.');
}

export function deselect() {
  const { selected } = input;
  clearMask();
  if (selected && !input.selected) say('Selection cleared.');
}

export function selectAll() {
  if (shared.sharedDocumentEdits.pending || !allowSharedTool('rectSelect')) return;
  if (input.gesture || model.loadingProject) return;
  applySelection((c) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, surfaces.mask.width, surfaces.mask.height);
  }, 'replace');
}

export function invert() {
  if (shared.sharedDocumentEdits.pending || !allowSharedTool('rectSelect')) return;
  if (input.gesture || model.loadingProject) return;
  input.smartSelectionLayer = null;
  input.smartPickedLayer = null;
  input.smartRequest++;
  if (input.smartPending) finishSmart('Recognition cancelled.');
  if (!input.selected) {
    selectAll();
    return;
  }
  invertSelectionPixels(surfaces.mc, surfaces.mask.width, surfaces.mask.height);
  updateSelectionBounds();
  renderOverlay();
}
