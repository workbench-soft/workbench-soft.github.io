// Generated from src/paint/engine/project-format.ts. Do not edit directly.
import { validText } from './text-metadata.js';
import { objectMetadata } from './smart-object-layers.js';
import { validLayerKey } from './project-validation.js';
import { prepareRetainedPng } from './project-retained-png.js';
export { projectHeader, validateProject, validateLayer } from './project-validation.js';
async function portableRaster({ pixelId: _pixelId, png, ...raster }) {
  return { ...raster, png: (await prepareRetainedPng(png)).url };
}
export async function portableProject({ resized: _resized, ...project }) {
  const layers = [];
  for (const { originalRaster, ...layer } of project.layers)
    layers.push({
      ...(await portableRaster(layer)),
      ...(originalRaster ? { originalRaster: await portableRaster(originalRaster) } : {}),
    });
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
