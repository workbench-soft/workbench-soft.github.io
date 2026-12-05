import { changeLayers } from './layer-edit.js';
export { changeLayers } from './layer-edit.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { settleOpacity } from './document-raster.js';
import { bindActive, refreshDirtyState } from './document-capture.js';
import { say } from './tool-settings.js';
import { clearMask } from './selection-state.js';
import { updateGuide } from './tool-palette.js';
import { renderLayers } from './layer-presentation.js';
import { finishSmart } from './smart-selection.js';
import { changeSharedLayer, sharedLayerAccess } from './shared-layer-actions.js';
import { activeLayer } from './document-state.js';
import { moveLayer as reorderLayer, patchLayer } from '../engine/layer-stack.js';
import { requestLayerName, normalizeLayerName } from '../../../public/paint/modules/layer-rename.js';

export function selectLayer(id: number) {
  if (
    input.gesture ||
    model.loadingProject ||
    shared.sharedHold ||
    shared.sharedDocumentEdits.pending ||
    !model.layers.some((item) => item.id === id)
  )
    return;
  settleOpacity();
  if (model.activeId === id) return;
  input.smartPickedLayer = null;
  if (input.selected) clearMask();
  input.smartRequest++;
  if (input.smartPending) finishSmart('Layer changed. Select an object again.');
  model.activeId = id;
  bindActive();
  refreshDirtyState();
  input.source = null;
  input.sampling = false;
  updateGuide();
  renderLayers();
}

export function moveLayer(id: number, targetId: number | undefined) {
  if (targetId === undefined) return;
  const item = model.layers.find((layer) => layer.id === id);
  const target = model.layers.find((layer) => layer.id === targetId);
  if (
    changeSharedLayer((commands) => {
      if (item && target) commands.move(item.layerKey, target.layerKey);
    })
  )
    return;
  changeLayers(() => {
    const next = reorderLayer(model.layers, id, targetId);
    if (!next) return false;
    model.layers = next;
  });
}

export function renameLayer() {
  if (input.gesture || model.loadingProject) return;
  if (!sharedLayerAccess(true).allowed) return say(sharedLayerAccess(true).reason);
  const layer = activeLayer();
  const generation = model.documentRevisions.generation;
  requestLayerName(document, layer.name, (value: string | null) => {
    const name = normalizeLayerName(value);
    if (!name || generation !== model.documentRevisions.generation) return;
    if (changeSharedLayer((commands) => commands.update(layer.layerKey, { name }))) return;
    changeLayers(() => {
      const current = model.layers.find((item) => item.id === layer.id);
      if (!current || current.name === name) return false;
      model.layers = patchLayer(model.layers, layer.id, { name });
    });
  });
}
