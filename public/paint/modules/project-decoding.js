// Generated from src/paint/engine/project-decoding.ts. Do not edit directly.
import { decodeProject } from './project-decode.js';
import { restoreRecoveryRasters } from './recovery-raster-storage.js';
export async function decodeProjectState(project, draftId, pixels, options) {
  const { maxPixels, maxLayers, maxLayerPixels, blendModes, newLayer, resizeHistory, rasterTransforms } = options;
  const restored = draftId ? await restoreRecoveryRasters(project, pixels) : project;
  const decoded = await decodeProject(restored, {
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
