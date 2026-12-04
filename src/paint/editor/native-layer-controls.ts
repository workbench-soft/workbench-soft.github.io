import type { LayerControlsState, LayerActionId } from '../ui/layer-controls-types';
import { requiredElement } from './dom.js';

export function renderNativeLayerControls(state: LayerControlsState) {
  const blend = requiredElement('layerBlend', HTMLSelectElement);
  const opacity = requiredElement('layerOpacity', HTMLInputElement);
  blend.value = state.blend;
  opacity.value = String(state.opacity);
  requiredElement('layerOpacityValue', HTMLOutputElement).textContent = state.opacity + '%';
  blend.disabled = !state.canEditProperties;
  opacity.disabled = !state.canEditProperties;
  const enabled: Record<LayerActionId, boolean | undefined> = {
    layerAdd: state.canAdd,
    layerDuplicate: state.canDuplicate,
    layerRename: state.canRename,
    layerDelete: state.canDelete,
    layerMerge: state.canMerge,
    layerUp: state.canMoveUp,
    layerDown: state.canMoveDown,
  };
  for (const [id, allowed] of Object.entries(enabled)) {
    requiredElement(id, HTMLButtonElement).disabled = !allowed;
  }
}
