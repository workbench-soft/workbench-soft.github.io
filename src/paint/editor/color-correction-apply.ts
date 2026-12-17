import type { AdvancedCorrectionSettings } from '../engine/color-correction-advanced-types.js';
import type { LayerColorCorrection } from '../engine/color-correction-layer.js';
import { layerCorrectionChanged } from '../engine/color-correction-layer.js';
import { loadCorrectionRenderer, currentCorrectionRenderer } from './color-correction-renderer.js';
import { model } from './state-model.js';
import { surfaces } from './state-surfaces.js';
import { makeCanvas } from './surfaces.js';
import { bindActive, documentState } from './document-capture.js';
import { publishCorrectionDisplay, renderDocument } from './document-raster.js';
import { remember } from './document-reset.js';
import { renderLayers } from './layer-presentation.js';
import type { captureCorrectionTarget } from './color-correction-capture.js';

import type { Layer } from './types.js';

type Target = Awaited<ReturnType<typeof captureCorrectionTarget>>;

async function commitCorrection(target: Target, correction: LayerColorCorrection | undefined) {
  target.assertCurrent();
  if (!layerCorrectionChanged(target.layer.colorCorrection, correction)) return;
  if (target.sharedCorrection) return target.sharedCorrection.apply(correction);
  return commitLocalLayerPatch(target.layer, { colorCorrection: correction }, target.assertCurrent);
}

export async function commitLocalLayerPatch(
  layer: Pick<Layer, 'id'>,
  patch: Partial<Layer>,
  assertCurrent: () => void,
) {
  assertCurrent();
  await loadCorrectionRenderer();
  assertCurrent();
  const before = documentState();
  const layers = model.layers.map((item) => (item.id === layer.id ? { ...item, ...patch } : item));
  const renderer = currentCorrectionRenderer();
  const prepared = before.compositionCorrection
    ? await renderer.prepareCompositionCorrection(
        layers,
        surfaces.image,
        before.compositionCorrection,
        makeCanvas,
        assertCurrent,
      )
    : await renderer.prepareCorrectionDisplay(layers, surfaces.image, makeCanvas, assertCurrent);
  assertCurrent();
  model.layers = layers;
  try {
    bindActive();
    publishCorrectionDisplay(prepared);
  } catch (error) {
    model.layers = before.layers;
    bindActive();
    renderDocument();
    throw error;
  } finally {
    prepared.width = prepared.height = 0;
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
