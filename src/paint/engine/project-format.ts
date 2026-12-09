import { validText } from './text-metadata.js';
import { objectMetadata } from './smart-object-layers.js';
import { encodeRasterSource } from './raster-transform-storage.js';
import { projectHeader, validLayerKey } from './project-validation.js';
import type { ObjectIdentity } from './smart-object-layer-types.js';
import type { Cache, Raster } from './raster-transform-storage-types.js';
import { retainedPngs } from './project-retained-png.js';

export { projectHeader, validateProject, validateLayer } from './project-validation.js';

type PortableLayer = { id: number; canvas: Raster };
type MetadataCandidate = ObjectIdentity & {
  visible: boolean;
  locked: boolean;
  opacity: number;
  blend: string;
  layerKey?: unknown;
  text?: Parameters<typeof validText>[0];
};

export function encodeProject<L extends PortableLayer>(
  width: number,
  height: number,
  layers: readonly L[],
  activeId: number,
  cache?: Cache<L['canvas']> | null,
) {
  return {
    ...projectHeader(width, height, layers, activeId),
    layers: layers.map(({ canvas, id: _id, ...metadata }) => {
      const originalRaster = encodeRasterSource(canvas, cache);
      const retained = retainedPngs.get(canvas)?.url;
      return {
        ...metadata,
        png: retained ?? canvas.toDataURL('image/png'),
        ...(retained ? { retainedSourcePng: true } : {}),
        ...(originalRaster ? { originalRaster } : {}),
      };
    }),
  };
}

export function layerMetadata<M extends MetadataCandidate>(m: M) {
  return {
    visible: m.visible,
    locked: m.locked,
    opacity: m.opacity,
    blend: m.blend,
    text: validText(m.text) ? m.text! : null,
    ...(validLayerKey(m.layerKey) ? { layerKey: m.layerKey } : {}),
    ...objectMetadata(m),
  };
}
