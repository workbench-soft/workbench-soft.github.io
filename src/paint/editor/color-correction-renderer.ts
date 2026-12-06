import { createCorrectionLoader } from '../engine/color-correction-loader.js';
import { renderLayersToCanvas } from '../engine/layer-compositor.js';

type Renderer = typeof import('../engine/color-correction-layer-render.js');

// The generated editor and renderer are sibling, same-origin modules.
// Do not request the renderer during ordinary editor startup.
const renderer = createCorrectionLoader<Renderer>(() =>
  import(new URL('./color-correction-renderer.js', import.meta.url).href),
);

export const loadCorrectionRenderer = renderer.load;
export const currentCorrectionRenderer = renderer.current;

export const renderEditorLayers: Renderer['renderCorrectionLayers'] = (display, size, layers, makeCanvas, region) => {
  if (layers.some((layer) => layer.visible && layer.colorCorrection?.enabled))
    return renderer.current().renderCorrectionLayers(display, size, layers, makeCanvas, region);
  return renderLayersToCanvas(display, size, layers, region);
};
