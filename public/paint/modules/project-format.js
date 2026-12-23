// Generated from src/paint/engine/project-format.ts. Do not edit directly.
import { validText } from './text-metadata.js';
import { objectMetadata } from './smart-object-layers.js';
import { validLayerKey } from './project-validation.js';
import { prepareRetainedPng } from './project-retained-png.js';
export { projectHeader, validateProject, validateLayer } from './project-validation.js';
async function portableLayer(layer) {
  const { originalRaster, pixelId: _pixelId, png, ...rest } = layer;
  return {
    ...rest,
    png: (await prepareRetainedPng(png)).url,
    ...(originalRaster ? { originalRaster: await portableLayer(originalRaster) } : {}),
  };
}
export async function portableProject({ layers: inputLayers, resized: _resized, ...project }) {
  const layers = [];
  for (const layer of inputLayers) layers.push(await portableLayer(layer));
  return { ...project, layers };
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
