import type { AdvancedCorrectionSettings } from '../engine/color-correction-advanced-types.js';
import type { LayerColorCorrection } from '../engine/color-correction-layer.js';
import { layerCorrectionChanged } from '../engine/color-correction-layer.js';
import { loadCorrectionRenderer, currentCorrectionRenderer } from './color-correction-renderer.js';
import { model } from './state-model.js';
import { surfaces } from './state-surfaces.js';
import { context2D } from './dom.js';
import { makeCanvas } from './surfaces.js';
import { bindActive, documentState } from './document-capture.js';
import { publishCorrectionDisplay, renderDocument } from './document-raster.js';
import { remember } from './document-reset.js';
import { renderLayers } from './layer-presentation.js';
import type { captureCorrectionTarget } from './color-correction-capture.js';
import type { Layer } from './types.js';

type Target = Awaited<ReturnType<typeof captureCorrectionTarget>>;

async function prepareDisplay(layers: readonly Layer[], assertCurrent: () => void) {
  const canvas = makeCanvas();
  const { width, height } = surfaces.image;
  canvas.width = width;
  canvas.height = height;
  const ctx = context2D(canvas);
  const { correctionTilePixels, renderCorrectionLayers } = currentCorrectionRenderer();
  const rows = Math.max(1, Math.floor(correctionTilePixels / width));
  for (let y = 0; y < height; y += rows) {
    assertCurrent();
    renderCorrectionLayers(ctx, canvas, layers, makeCanvas, { x: 0, y, w: width, h: Math.min(rows, height - y) });
    if (y + rows < height) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }
  assertCurrent();
  return canvas;
}

async function commitCorrection(target: Target, correction: LayerColorCorrection | undefined) {
  target.assertCurrent();
  if (!layerCorrectionChanged(target.layer.colorCorrection, correction)) return;
  await loadCorrectionRenderer();
  target.assertCurrent();
  const before = documentState();
  const layers = model.layers.map((layer) =>
    layer.id === target.layer.id ? { ...layer, colorCorrection: correction } : layer,
  );
  const prepared = await prepareDisplay(layers, target.assertCurrent);
  target.assertCurrent();
  model.layers = layers;
  try {
    bindActive();
    publishCorrectionDisplay(prepared);
  } catch (error) {
    model.layers = before.layers;
    bindActive();
    renderDocument();
    throw error;
  }
  remember(before);
  renderLayers();
}

export async function applyLayerColorCorrection(
  target: Target,
  settings: AdvancedCorrectionSettings,
  enabled: boolean,
) {
  target.assertCurrent();
  await loadCorrectionRenderer();
  target.assertCurrent();
  const next = currentCorrectionRenderer().upsertCorrectionRecord(
    target.layer.colorCorrection,
    target.index,
    settings,
    enabled,
    target.mask,
  );
  return commitCorrection(target, next);
}

export async function removeLayerColorCorrection(target: Target) {
  target.assertCurrent();
  await loadCorrectionRenderer();
  target.assertCurrent();
  const next = currentCorrectionRenderer().removeCorrectionRecord(target.layer.colorCorrection, target.index);
  return commitCorrection(target, next);
}

export async function reorderLayerColorCorrection(target: Target, direction: -1 | 1) {
  target.assertCurrent();
  await loadCorrectionRenderer();
  target.assertCurrent();
  const next = currentCorrectionRenderer().reorderCorrectionRecord(
    target.layer.colorCorrection,
    target.index,
    direction,
  );
  return commitCorrection(target, next);
}
