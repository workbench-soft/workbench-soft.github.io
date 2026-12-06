import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { hoverPoint } from './pointer-modifiers.js';
import { advancedValue } from './properties.js';
import { refreshSelectionHandles } from './selection-state.js';
import { refreshTransformFrame } from './selection-preview.js';
import { updateCloneIndicator } from './pointer-clone-indicator.js';
import { updateAxisIndicator } from './pointer-axis-indicator.js';

export function refreshCloneIndicators(updateHandles = true) {
  const hover = hoverPoint();
  const moving = input.gesture?.kind === 'pan' || view.navigation.navigating;
  const panning = input.space || moving;
  updateCloneIndicator(hover, panning);
  updateAxisIndicator(hover);
  const axis = !surfaces.axisCursor.hidden;
  const viewportCursor = axis ? 'none' : moving ? 'grabbing' : 'grab';
  const stageCursor =
    axis || !surfaces.cloneCursor.hidden
      ? 'none'
      : moving
        ? 'grabbing'
        : panning || input.tool === 'hand'
          ? 'grab'
          : input.tool === 'transform' || (input.tool === 'inpaint' && advancedValue('inpaintMaskMode') === 'move')
            ? 'move'
            : input.tool === 'text'
              ? 'text'
              : 'crosshair';
  if (surfaces.viewport.style.cursor !== viewportCursor) surfaces.viewport.style.cursor = viewportCursor;
  if (surfaces.stage.style.cursor !== stageCursor) surfaces.stage.style.cursor = stageCursor;
  if (updateHandles) {
    refreshSelectionHandles();
    refreshTransformFrame();
  }
}
