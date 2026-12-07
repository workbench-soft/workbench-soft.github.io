import { createCorrectionLoader } from '../engine/color-correction-loader.js';
import { renderLayersToCanvas } from '../engine/layer-compositor.js';
import { hasEnabledCorrection } from '../engine/color-correction-layer.js';

import type { CorrectionStack } from '../engine/color-correction-stack.js';

type Renderer = typeof import('../engine/color-correction-renderer-entry.js');
type LayerRenderArguments = Parameters<Renderer['renderCorrectionLayers']>;

// The generated editor and renderer are sibling, same-origin modules.
// Do not request the renderer during ordinary editor startup.
let attempt = 0;
const renderer = createCorrectionLoader<Renderer>(() => {
  const url = new URL('./color-correction-renderer.js', import.meta.url);
  // A failed browser module fetch may be cached by URL for the document lifetime.
  if (attempt++) url.searchParams.set('retry', String(attempt));
  return import(url.href);
});

export const loadCorrectionRenderer = renderer.load;
export const currentCorrectionRenderer = renderer.current;

export function renderEditorLayers(
  display: LayerRenderArguments[0],
  size: LayerRenderArguments[1],
  layers: LayerRenderArguments[2],
  makeCanvas: LayerRenderArguments[3],
  region: LayerRenderArguments[4] = null,
  composition?: CorrectionStack,
) {
  if (composition?.records.some((record) => record.enabled))
    return renderer.current().renderCompositionCorrection(display, size, layers, makeCanvas, composition, region);
  if (layers.some((layer) => layer.visible && hasEnabledCorrection(layer.colorCorrection)))
    return renderer.current().renderCorrectionLayers(display, size, layers, makeCanvas, region);
  return renderLayersToCanvas(display, size, layers, region);
}
