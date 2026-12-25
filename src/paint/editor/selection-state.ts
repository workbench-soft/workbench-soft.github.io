import { say } from './tool-settings.js';
import type { ModifierInput } from './input-types.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { view } from './state-view.js';
import { canEdit } from './document-state.js';
import { advancedValue, setAdvancedField, setPropertyButton } from './properties.js';
import { finishSmart } from './smart-selection.js';
import { discardFloatingReview } from './inpaint-dialog-lifecycle.js';
import { clearSelectionState } from './document-reset.js';
import { renderOverlay } from './selection-preview.js';
import { makeCanvas } from './surfaces.js';
import { requiredElement } from './dom.js';
import { selectionFeatherRadius as normalizeSelectionFeather, compositeSelection } from '../engine/selection-mask.js';
import { featherMask } from '../engine/inpaint-mask.js';
import { pixelBounds } from '../engine/pixel-bounds.js';

export function refreshSelectionActions() {
  const available = Boolean(input.selected && input.selectionBounds && canEdit() && input.tool !== 'inpaint');
  setPropertyButton('inpaintOpen', { disabled: !input.selected });
  setPropertyButton('inpaintClear', { disabled: !input.selected });
  setPropertyButton('clear', { disabled: input.tool === 'inpaint' });
  setPropertyButton('liftCopy', { disabled: !available });
  setPropertyButton('liftCut', { disabled: !available });
  setAdvancedField('liftFill', { disabled: !available });
  setAdvancedField('liftColor', { disabled: !available || !advancedValue('liftFill') });
  ui.propertyPresentation.setLiftFill(advancedValue('liftFill'));
}

export function clearMask() {
  if (input.gesture || model.loadingProject) return;
  discardFloatingReview();
  input.smartRequest++;
  if (input.smartPending) finishSmart('Recognition cancelled.');
  surfaces.mc.clearRect(0, 0, surfaces.mask.width, surfaces.mask.height);
  clearSelectionState();
  renderOverlay();
}

export function selectionFeatherRadius() {
  return normalizeSelectionFeather(advancedValue('selectionFeather'));
}

export function applySelection(draw: (context: CanvasRenderingContext2D) => void, mode: string, radius = 0) {
  input.smartSelectionLayer = null;
  input.smartPickedLayer = null;
  input.smartRequest++;
  if (input.smartPending) finishSmart('Recognition cancelled.');
  compositeSelection(surfaces.mask, surfaces.mc, draw, mode, radius, makeCanvas, featherMask);
  input.selected = true;
  updateSelectionBounds();
  renderOverlay();
}

export function maskMode(e: Partial<Pick<ModifierInput, 'shiftKey' | 'altKey'>>) {
  if (['wand', 'smart'].includes(input.tool) && e.shiftKey) return 'add';
  return advancedValue('selectionMode');
}

// Selection bounds use image pixels; zoom is applied only to the DOM handles.
export function updateSelectionBounds() {
  input.selectionVersion++;
  input.selectionBounds = input.selected ? pixelBounds(surfaces.mask) : null;
  input.selected = Boolean(input.selectionBounds);
  shared.sharedPresence?.setSelection(input.selectionBounds);
  const b = input.selectionBounds;
  say(b ? 'Selection: ' + b.w + ' × ' + b.h + ' px' : 'Selection cleared.');
}

export function refreshSelectionHandles() {
  const handles = requiredElement('selectionHandles', HTMLDivElement);
  const b =
    input.gesture?.kind === 'resize' || input.gesture?.kind === 'inpaintMaskTransform'
      ? input.gesture.target || input.gesture.bounds
      : input.selectionBounds;
  handles.hidden =
    !b ||
    !(input.selections.has(input.tool) || ['wand', 'smart', 'inpaint'].includes(input.tool)) ||
    view.navigation.navigating ||
    (!!input.gesture && !['resize', 'inpaintMaskTransform'].includes(input.gesture.kind));
  if (handles.hidden || !b) return;
  for (const handle of handles.querySelectorAll('[data-corner]')) {
    if (!(handle instanceof HTMLElement)) continue;
    const corner = handle.dataset.corner;
    if (!corner) continue;
    handle.style.left = (b.x + (corner.endsWith('e') ? b.w : 0)) * view.zoom + 'px';
    handle.style.top = (b.y + (corner.startsWith('s') ? b.h : 0)) * view.zoom + 'px';
  }
}
