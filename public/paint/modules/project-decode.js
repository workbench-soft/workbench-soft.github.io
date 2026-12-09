// Generated from src/paint/engine/project-decode.ts. Do not edit directly.
import { validateProject, validateLayer, layerMetadata } from './project-format.js';
import { reserveRecoveryPixels } from './recovery-pixel-budget.js';
import { validateRasterSource, restoreRasterSource } from './raster-transform-storage.js';
import { decodeProjectLayers } from './project-layer-decoder.js';
import { projectRasterAdmission } from './project-raster-cache.js';
import { prepareRetainedPng, retainedPngs } from './project-retained-png.js';
export async function decodeProject(p, { limits, blendModes, recovery, newLayer, pixels = new Map(), cache }) {
  const validate = projectRasterAdmission(pixels);
  return decodeProjectLayers(p, pixels, {
    recovery,
    validateProject: (project) => validateProject(project, limits),
    validateLayer: (layer) => validateLayer(layer, blendModes, recovery),
    validateSource: (source, width, height) => validateRasterSource(source, width, height, recovery),
    validateImages: async (layer, width, height) => {
      await validate(layer.png, width, height);
      const source = layer.originalRaster;
      if (source) await validate(source.png, source.width ?? width, source.height ?? height);
    },
    reserve: reserveRecoveryPixels,
    newLayer,
    decodeRaster: async (png, canvas, width, height, retained) => {
      const bitmap = new Image();
      const url = recovery ? URL.createObjectURL(png) : png;
      try {
        bitmap.src = url;
        await bitmap.decode();
        if (bitmap.naturalWidth !== width || bitmap.naturalHeight !== height) throw Error('Incorrect layer size.');
        canvas.getContext('2d').drawImage(bitmap, 0, 0);
        if (retained) retainedPngs.set(canvas, await prepareRetainedPng(png));
      } finally {
        if (recovery) URL.revokeObjectURL(url);
      }
    },
    restoreSource: (item, source, width, height) =>
      restoreRasterSource(item, source, width, height, { cache, pixels, recovery, newLayer }),
    metadata: layerMetadata,
  });
}
