import { validateProject, validateLayer, layerMetadata } from './project-format.js';
import { reserveRecoveryPixels } from './recovery-pixel-budget.js';
import { validateRasterSource, restoreRasterSource } from './raster-transform-storage.js';
import { decodeProjectLayers } from './project-layer-decoder.js';
import { projectRasterAdmission } from './project-raster-cache.js';
import { prepareRetainedPng, retainedPngs } from './project-retained-png.js';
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
  const validate = projectRasterAdmission(pixels);
  // The layer decoder validates the header, every layer and every retained source
  // before reading metadata, admitting PNGs or allocating a canvas.
  return decodeProjectLayers(p as SerializedProject, pixels, {
    recovery,
    validateProject: (project) => validateProject(project, limits),
    validateLayer: (layer) => validateLayer(layer, blendModes, recovery),
    validateSource: (source, width, height) => validateRasterSource(source as Candidate, width, height, recovery),
    validateImages: async (layer, width, height) => {
      await validate(layer.png, width, height);
      const source = layer.originalRaster;
      if (source) await validate(source.png, source.width ?? width, source.height ?? height);
    },
    reserve: reserveRecoveryPixels,
    newLayer,
    decodeRaster: async (png, canvas, width, height, retained) => {
      const bitmap = new Image();
      const url = recovery ? URL.createObjectURL(png as Blob) : (png as string);
      try {
        bitmap.src = url;
        await bitmap.decode();
        if (bitmap.naturalWidth !== width || bitmap.naturalHeight !== height) throw Error('Incorrect layer size.');
        canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
        if (retained) retainedPngs.set(canvas, await prepareRetainedPng(png));
      } finally {
        if (recovery) URL.revokeObjectURL(url);
      }
    },
    restoreSource: (item, source, width, height) =>
      restoreRasterSource(item, source as Stored | undefined, width, height, { cache, pixels, recovery, newLayer }),
    metadata: layerMetadata,
  });
}
