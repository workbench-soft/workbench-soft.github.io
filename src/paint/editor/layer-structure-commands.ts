import type { LayerControlsPort } from '../ui/layer-controls-types';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { changeLayers, moveLayer, renameLayer } from './layer-actions.js';
import { layerRoom, replaceActive } from './document-raster.js';
import { activeLayer } from './document-state.js';
import { makeCanvas, retainedBounds } from './surfaces.js';
import { say } from './tool-settings.js';
import { addLayer } from './layer-commands.js';
import { insertLayer, deleteLayer } from '../engine/layer-stack.js';
import { canMergeCorrectedLayers } from '../engine/color-correction-layer.js';
import { mergeDown } from '../../../public/paint/modules/layer-operations.js';

function moveAdjacent(direction: -1 | 1) {
  const index = model.layers.findIndex((layer) => layer.id === model.activeId);
  const target = model.layers[index + direction];
  if (target) moveLayer(model.activeId, target.id);
}

export function createLayerStructureCommands(): LayerControlsPort['commands']['actions'] {
  return {
    layerAdd: () => addLayer(),
    layerDuplicate: () =>
      changeLayers(() => {
        if (!layerRoom()) return false;
        const item = model.layerFactory.duplicate(activeLayer());
        model.layers = insertLayer(model.layers, model.activeId, item);
        model.activeId = item.id;
      }, 'add'),
    layerRename: renameLayer,
    layerMerge: () =>
      changeLayers(() => {
        if (!canMergeCorrectedLayers(model.layers, model.activeId)) return false;
        const merged = mergeDown(model.layers, model.activeId, makeCanvas, retainedBounds);
        if (!merged) return false;
        model.layers = merged.layers;
        model.activeId = merged.activeId;
        if (shared.sharedEditor?.active) replaceActive({ layerKey: crypto.randomUUID().replaceAll('-', '') });
        say('Layers merged. Undo restores both original layers.');
      }),
    layerDelete: () =>
      changeLayers(() => {
        const next = deleteLayer(model.layers, model.activeId);
        if (!next) return false;
        model.layers = next.layers;
        model.activeId = next.activeId;
      }, 'delete'),
    layerUp: () => moveAdjacent(1),
    layerDown: () => moveAdjacent(-1),
  };
}
