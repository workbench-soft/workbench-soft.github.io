import { validateProject, validateLayer, layerMetadata } from './project-format.js';
import { reserveRecoveryPixels } from './recovery-pixel-budget.js';
import { validateRasterSource, restoreRasterSource } from './raster-transform-storage.js';
import { decodeProjectLayers } from './project-layer-decoder.js';
import { validateProjectRaster } from './project-raster-admission.js';

export async function decodeProject(p, { limits, blendModes, recovery, newLayer, pixels = new Map(), cache }) {
  return decodeProjectLayers(p, pixels, {
    recovery,
    validateProject: (project) => validateProject(project, limits),
    validateLayer: (layer) => validateLayer(layer, blendModes, recovery),
    validateSource: (source, width, height) => validateRasterSource(source, width, height, recovery),
    validateImages: async (layer, width, height) => {
      await validateProjectRaster(layer.png, width, height);
      const source = layer.originalRaster;
      if (source) await validateProjectRaster(source.png, source.width ?? width, source.height ?? height);
    },
    reserve: reserveRecoveryPixels,
    newLayer,
    decodeRaster: async (png, canvas, width, height) => {
      const bitmap = new Image();
      const url = recovery ? URL.createObjectURL(png) : png;
      try {
        bitmap.src = url;
        await bitmap.decode();
        if (bitmap.naturalWidth !== width || bitmap.naturalHeight !== height) throw Error('Incorrect layer size.');
        canvas.getContext('2d').drawImage(bitmap, 0, 0);
      } finally {
        if (recovery) URL.revokeObjectURL(url);
      }
    },
    restoreSource: (item, source, width, height) =>
      restoreRasterSource(item, source, width, height, { cache, pixels, recovery, newLayer }),
    metadata: layerMetadata,
  });
}
