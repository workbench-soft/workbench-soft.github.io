import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { activeLayer, canEdit } from './document-state.js';
import { sharedLayerAccess } from './shared-layer-actions.js';
import { retainedBounds } from './surfaces.js';
import { renderNativeLayerControls } from './native-layer-controls.js';
import { setPropertyButton } from './properties.js';
import { refreshTransformFrame, renderOverlay } from './selection-preview.js';
import { refreshSelectionActions } from './selection-state.js';
import { canMergeCorrectedLayers } from '../engine/color-correction-layer.js';
import { canMergeDown } from '../../../public/paint/modules/layer-operations.js';
import { showPhotoDropZone } from './photo-drop-zone.js';

export function layerControlState() {
  const item = activeLayer();
  const editable = sharedLayerAccess(true).allowed;
  const add = !shared.sharedHold && shared.sharedDocumentEdits.access('add').allowed;
  const result = !shared.sharedHold && shared.sharedDocumentEdits.access('result').allowed;
  const remove = !shared.sharedHold && shared.sharedDocumentEdits.access('delete').allowed;
  return {
    blend: item.blend,
    opacity: Math.round(item.opacity * 100),
    canEditProperties: editable,
    canAdd: add,
    canDuplicate: add,
    canRename: editable,
    canDelete: remove && model.layers.length > 1 && !item.locked,
    canMerge:
      result &&
      canMergeCorrectedLayers(model.layers, model.activeId) &&
      canMergeDown(model.layers, model.activeId, retainedBounds),
    canMoveUp: editable && model.layers.at(-1)?.id !== model.activeId,
    canMoveDown: editable && model.layers[0].id !== model.activeId,
  };
}

export function refreshLayerControls() {
  const state = layerControlState();
  ui.layerControlsPort?.update(state);
  if (ui.layerControlsPort?.isReactOwned()) return;
  renderNativeLayerControls(state);
}

export function renderLayers(refreshActive = false) {
  showPhotoDropZone(false);
  if (refreshActive) surfaces.layerBounds.invalidate(activeLayer().canvas);
  ui.renderLayerList?.(model.layers, model.activeId, refreshActive);
  ui.layerPort.update(model.layers, model.activeId, refreshActive, sharedLayerAccess(true).allowed);
  const item = activeLayer();
  refreshLayerControls();
  setPropertyButton('editText', { disabled: !item.text || !canEdit() });
  setPropertyButton('layerImport', { disabled: !shared.sharedDocumentEdits.access('add').allowed });
  if (input.tool === 'transform') {
    input.transformBounds = input.selectionBounds || surfaces.layerBounds.get(item.canvas) || null;
    renderOverlay();
  } else if (input.tool === 'smart') refreshTransformFrame();
  refreshSelectionActions();
}
