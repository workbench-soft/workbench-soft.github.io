import { input } from './state-input.js';
import { model } from './state-model.js';
import { ui } from './state-ui.js';
import { changeSharedLayer, sharedLayerAccess } from './shared-layer-actions.js';
import { changeLayers, moveLayer, renameLayer, selectLayer } from './layer-actions.js';
import { requiredElement } from './dom.js';
import { toggleLayer } from '../engine/layer-stack.js';
import { createLayerList } from '../../../public/paint/modules/layer-list.js';
import { publishLayerPort } from '../../../public/paint/modules/layer-command-port.js';

export function initializeLayerList() {
  ui.layerActions = {
    busy: () => Boolean(input.gesture || model.loadingProject || !sharedLayerAccess(true).allowed),
    editable: () => sharedLayerAccess(true).allowed,
    select: selectLayer,
    move: moveLayer,
    rename: (id) => {
      if (input.gesture || model.loadingProject) return;
      selectLayer(id);
      renameLayer();
    },
    toggle: (id, property) => {
      if (property !== 'visible' && property !== 'locked') return;
      if (
        changeSharedLayer((commands) => {
          const item = model.layers.find((layer) => layer.id === id);
          if (item) commands.update(item.layerKey, { [property]: !item[property] });
        })
      )
        return;
      changeLayers(() => {
        model.layers = toggleLayer(model.layers, id, property);
      });
    },
  };
  ui.renderLayerList = createLayerList(requiredElement('layerList', HTMLDivElement), ui.layerActions);
  ui.layerPort = publishLayerPort(document, ui.layerActions, () => {
    ui.renderLayerList = null;
  });
}
