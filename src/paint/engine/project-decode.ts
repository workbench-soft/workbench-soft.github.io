import { recoveryRasterByteBudget } from './raster-limits.js';
import { validateProject, validateLayer, layerMetadata } from './project-format.js';
import { reserveRecoveryPixels } from './recovery-pixel-budget.js';
import { validateRasterSource, restoreRasterSource } from './raster-transform-storage.js';
import { decodeProjectLayers } from './project-layer-decoder.js';
import { projectRasterAdmission } from './project-raster-cache.js';
import { drawProjectPng } from './project-retained-png.js';
import type { Candidate, Restore, Stored } from './raster-transform-storage-types.js';

type Layer = { id: number; canvas: HTMLCanvasElement };
type SerializedLayer = Parameters<typeof layerMetadata>[0] & {
  name: string;
  png: string | Blob;
  pixelId?: number;
  retainedSourcePng?: unknown;
  originalRaster?: Stored;
};
type SerializedProject = { width: number; height: number; layers: readonly SerializedLayer[]; active?: number };
export type DecodeOptions<L extends Layer> = {
  limits: Parameters<typeof validateProject>[1];
  blendModes: ReadonlySet<string>;
  recovery: boolean;
  newLayer: (name: string, width: number, height: number) => L;
  pixels?: Map<number, HTMLCanvasElement>;
  cache?: Restore['cache'];
};

export async function decodeProject<L extends Layer>(
  p: unknown,
  { limits, blendModes, recovery, newLayer, pixels = new Map(), cache }: DecodeOptions<L>,
) {
  const validate = projectRasterAdmission(pixels, limits.maxPixels);
  // The layer decoder validates the header, every layer and every retained source
  // before reading metadata, admitting PNGs or allocating a canvas.
  return decodeProjectLayers(p as SerializedProject, pixels, {
    recovery,
    validateProject: (project) => validateProject(project, limits),
    validateLayer: (layer) => validateLayer(layer, blendModes, recovery),
    validateSource: (source, width, height) =>
      validateRasterSource(source as Candidate, width, height, recovery, limits.maxPixels),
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
      restoreRasterSource(item, source as Stored | undefined, width, height, {
        cache,
        pixels,
        recovery,
        newLayer,
        maxPixels: limits.maxPixels,
      }),
    metadata: layerMetadata,
  });
}
