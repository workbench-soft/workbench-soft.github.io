import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { finishSmart } from './smart-selection.js';
import { bindActive, documentState, refreshDirtyState } from './document-capture.js';
import { makeCanvas } from './surfaces.js';
import { activeLayer } from './document-state.js';
import { say } from './tool-settings.js';
import { changeSharedLayer } from './shared-layer-actions.js';
import { renderLayers } from './layer-presentation.js';
import { remember } from './document-reset.js';
import { renderEditorLayers } from './color-correction-renderer.js';
import { patchLayer } from '../engine/layer-stack.js';
import { copyRasterSurface } from '../engine/raster-surface.js';
import { hasLayerRoom, countRetainedLayerPixels } from '../engine/document-model.js';
import { localPhotoLayerPixels, standardRasterPixels } from '../engine/raster-limits.js';
import type { Bounds, Layer } from './types.js';

function invalidateRasterAnalysis() {
  input.smartImageVersion++;
  if (input.smartPending) finishSmart('Image changed. Select an object again.');
}
export function renderDocument(region: Bounds | null = null) {
  invalidateRasterAnalysis();
  renderEditorLayers(
    surfaces.displayCtx,
    surfaces.image,
    model.layers,
    makeCanvas,
    region,
    model.compositionCorrection,
  );
}
export function publishCorrectionDisplay(canvas: HTMLCanvasElement) {
  invalidateRasterAnalysis();
  const ctx = surfaces.displayCtx;
  ctx.save();
  try {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'copy';
    ctx.drawImage(canvas, 0, 0);
  } finally {
    ctx.restore();
  }
}
export function replaceActive(patch: Partial<Layer>) {
  model.layers = patchLayer(model.layers, model.activeId, patch);
  bindActive();
}

// Copy on write: undo snapshots share unchanged layer canvases.
export function prepareEdit() {
  const before = documentState();
  const { canvas } = copyRasterSurface(
    makeCanvas,
    activeLayer().canvas,
    surfaces.image.width,
    surfaces.image.height,
    true,
  );
  replaceActive({ canvas });
  return before;
}
export function layerRoom() {
  const { width, height } = surfaces.image;
  const retained = countRetainedLayerPixels(model.layers, surfaces.rasterTransforms.retained);
  const largeLocal =
    !shared.sharedEditor?.active && (width * height > standardRasterPixels || retained > model.maxLayerPixels);
  const budget = largeLocal ? localPhotoLayerPixels : model.maxLayerPixels;
  if (
    !hasLayerRoom(model.layers.length, width, height, model.maxLayers, budget) ||
    retained + width * height > budget
  ) {
    say('Layer limit reached for this canvas size.');
    return false;
  }
  return true;
}
export function settleOpacity() {
  const result = model.opacityTransaction.settle(activeLayer());
  if (!result) return;
  if (shared.sharedEditor?.active) {
    const item = activeLayer();
    const opacity = item.opacity;
    const previous = result.before.layers.find((layer) => layer.id === item.id);
    if (previous) replaceActive({ opacity: previous.opacity });
    shared.sharedEditor.flush();
    if (result.changed) changeSharedLayer((commands) => commands.update(item.layerKey, { opacity }));
    renderDocument();
    renderLayers();
    refreshDirtyState();
    shared.sharedEditor.flush();
    return;
  }
  if (result.changed) remember(result.before);
  else refreshDirtyState();
}
