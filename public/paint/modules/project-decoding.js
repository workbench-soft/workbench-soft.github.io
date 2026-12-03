import { decodeProject } from './project-decode.js';

export async function decodeProjectState(project, draftId, pixels, options) {
  const { maxPixels, maxLayers, maxLayerPixels, blendModes, newLayer, resizeHistory } = options;
  const decoded = await decodeProject(project, {
    limits: { maxPixels, maxLayers, maxLayerPixels },
    blendModes,
    recovery: Boolean(draftId),
    newLayer,
    pixels,
  });
  const state = { ...decoded, revision: Symbol() };
  if (project.resized) resizeHistory.add(state);
  return state;
}
