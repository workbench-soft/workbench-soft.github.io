import { decodeProject } from './project-decode.js';

export async function decodeProjectState(project, draftId, pixels, options) {
  const { maxPixels, maxLayers, maxLayerPixels, blendModes, newLayer, resizeHistory, rasterTransforms } = options;
  const decoded = await decodeProject(project, {
    limits: { maxPixels, maxLayers, maxLayerPixels },
    blendModes,
    recovery: Boolean(draftId),
    newLayer,
    pixels,
    cache: rasterTransforms,
  });
  const state = { ...decoded, revision: Symbol() };
  if (project.resized) resizeHistory.add(state);
  return state;
}
