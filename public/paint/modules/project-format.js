// Generated from src/paint/engine/project-format.ts. Do not edit directly.
import { validText } from './text-metadata.js';
import { objectMetadata } from './smart-object-layers.js';
import { encodeRasterSource } from './raster-transform-storage.js';
import { projectHeader, validLayerKey } from './project-validation.js';
export { projectHeader, validateProject, validateLayer } from './project-validation.js';
export function encodeProject(width, height, layers, activeId, cache) {
  return {
    ...projectHeader(width, height, layers, activeId),
    layers: layers.map(({ canvas, id: _id, ...metadata }) => {
      const originalRaster = encodeRasterSource(canvas, cache);
      return {
        ...metadata,
        png: canvas.toDataURL('image/png'),
        ...(originalRaster ? { originalRaster } : {}),
      };
    }),
  };
}
export function layerMetadata(m) {
  return {
    visible: m.visible,
    locked: m.locked,
    opacity: m.opacity,
    blend: m.blend,
    text: validText(m.text) ? m.text : null,
    ...(validLayerKey(m.layerKey) ? { layerKey: m.layerKey } : {}),
    ...objectMetadata(m),
  };
}
