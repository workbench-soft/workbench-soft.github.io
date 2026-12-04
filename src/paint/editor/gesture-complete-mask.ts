import type { EditorGesture } from './types.js';
import { isMaskGesture } from './gesture-kind.js';
import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { clearLayer } from './drawing-composite.js';
import { updateSelectionBounds } from './selection-state.js';
import { renderOverlay } from './selection-preview.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { resizeViewport } from './viewport-navigation.js';
import { openAi } from './inpaint-dialog.js';
import { completeInpaintMask } from '../engine/selection-gesture-completion.js';
import { restoreMask } from '../engine/inpaint-mask.js';

export function completeMaskGesture(g: EditorGesture, cancel: boolean) {
  if (!isMaskGesture(g)) return;
  completeInpaintMask(g, cancel, {
    restore: (g) => restoreMask(g, surfaces.mask),
    clearStroke: clearLayer,
    select() {
      input.selected = true;
    },
    updateBounds: updateSelectionBounds,
    overlay: renderOverlay,
    pointer: refreshCloneIndicators,
    resize: resizeViewport,
    selected: () => input.selected,
    open: () => openAi(true),
  });
}
