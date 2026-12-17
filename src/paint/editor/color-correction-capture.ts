import { captureSharedCorrection } from './shared-correction-capture.js';
import { makeCanvas } from './surfaces.js';
import { model } from './state-model.js';
import { input } from './state-input.js';
import { activeLayer } from './document-state.js';
import { correctionUnavailable } from './color-correction-availability.js';
import { surfaces } from './state-surfaces.js';
import { loadCorrectionRenderer, currentCorrectionRenderer } from './color-correction-renderer.js';
import type { CorrectionOpenOptions } from '../ui/color-correction-panel-types.js';

export function captureLayerRevision() {
  const layer = activeLayer();
  const revision = model.documentRevisions.revision;
  const generation = model.documentRevisions.generation;
  const rasterVersion = input.smartImageVersion;
  const selectionVersion = input.selectionVersion;
  const selected = input.selected;
  const source = layer.canvas;
  function assertCurrent() {
    if (
      correctionUnavailable() ||
      model.documentRevisions.generation !== generation ||
      model.documentRevisions.revision !== revision ||
      input.smartImageVersion !== rasterVersion ||
      input.selectionVersion !== selectionVersion ||
      input.selected !== selected ||
      model.activeId !== layer.id ||
      activeLayer().layerKey !== layer.layerKey ||
      activeLayer().canvas !== source
    )
      throw new Error('Correction target changed.');
  }
  return { layer, assertCurrent };
}

export async function captureCorrectionTarget(options: CorrectionOpenOptions = {}) {
  const { layer, assertCurrent: assertLayer } = captureLayerRevision();
  const selectionEnabled = input.selected;
  const sharedCorrection = captureSharedCorrection({ kind: 'layer', layerId: layer.layerKey });
  function assertCurrent() {
    sharedCorrection?.assertCurrent();
    assertLayer();
  }
  await loadCorrectionRenderer();
  assertCurrent();
  const renderer = currentCorrectionRenderer();
  const selectionMask = selectionEnabled
    ? () => {
        const bounds = input.selectionBounds;
        if (!bounds) throw new Error('Correction selection disappeared.');
        return renderer.captureCorrectionSelectionAlpha(surfaces.mc, bounds, surfaces.mask);
      }
    : undefined;
  return {
    ...renderer.captureLayerCorrectionPreview(layer, options, makeCanvas, assertCurrent, selectionMask),
    sharedCorrection,
  };
}
