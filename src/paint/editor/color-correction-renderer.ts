import { createCorrectionLoader } from '../engine/color-correction-loader.js';
import { renderLayersToCanvas } from '../engine/layer-compositor.js';
import { hasEnabledCorrection } from '../engine/color-correction-stack-ops.js';

type Renderer = typeof import('../engine/color-correction-layer-render.js');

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

export const renderEditorLayers: Renderer['renderCorrectionLayers'] = (display, size, layers, makeCanvas, region) => {
  if (layers.some((layer) => layer.visible && hasEnabledCorrection(layer.colorCorrection)))
    return renderer.current().renderCorrectionLayers(display, size, layers, makeCanvas, region);
  return renderLayersToCanvas(display, size, layers, region);
};
