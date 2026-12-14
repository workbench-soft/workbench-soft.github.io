// Generated from src/paint/engine/project-decode.ts. Do not edit directly.
import { recoveryRasterByteBudget } from './raster-limits.js';
import { validateProject, validateLayer, layerMetadata } from './project-format.js';
import { reserveRecoveryPixels } from './recovery-pixel-budget.js';
import { validateRasterSource, restoreRasterSource } from './raster-transform-storage.js';
import { decodeProjectLayers } from './project-layer-decoder.js';
import { projectRasterAdmission } from './project-raster-cache.js';
import { drawProjectPng } from './project-retained-png.js';
export async function decodeProject(p, { limits, blendModes, recovery, newLayer, pixels = new Map(), cache }) {
  const validate = projectRasterAdmission(pixels, limits.maxPixels);
  return decodeProjectLayers(p, pixels, {
    recovery,
    validateProject: (project) => validateProject(project, limits),
    validateLayer: (layer) => validateLayer(layer, blendModes, recovery),
    validateSource: (source, width, height) => validateRasterSource(source, width, height, recovery, limits.maxPixels),
    validateImages: async (layer, width, height) => {
      await validate(layer.png, width, height);
      const source = layer.originalRaster;
      if (source) await validate(source.png, source.width ?? width, source.height ?? height);
    },
    reserve: (operation, width, height) =>
      reserveRecoveryPixels(operation, width, height, recoveryRasterByteBudget(limits.maxPixels)),
    newLayer,
    async decodeRaster(png, canvas, width, height, retained) {
      await drawProjectPng(png, width, height, () => canvas, retained === true);
    },
    restoreSource: (item, source, width, height) =>
      restoreRasterSource(item, source, width, height, {
        cache,
        pixels,
        recovery,
        newLayer,
        maxPixels: limits.maxPixels,
      }),
    metadata: layerMetadata,
  });
}
