import { validText } from './text-metadata.js';
import { objectMetadata } from './smart-object-layers.js';
import { validLayerKey } from './project-validation.js';
import type { ObjectIdentity } from './smart-object-layer-types.js';
import { prepareRetainedPng } from './project-retained-png.js';

export { projectHeader, validateProject, validateLayer } from './project-validation.js';

type EncodedRaster = { png: Blob; pixelId?: number; originalRaster?: EncodedRaster };
type MetadataCandidate = ObjectIdentity & {
  visible: boolean;
  locked: boolean;
  opacity: number;
  blend: string;
  layerKey?: unknown;
  text?: Parameters<typeof validText>[0];
};

async function portableRaster<T extends EncodedRaster>({ pixelId: _pixelId, png, ...raster }: T) {
  return { ...raster, png: (await prepareRetainedPng(png)).url };
}

// A project file is a recovery snapshot with inline PNGs and without its session-only pixel IDs.
export async function portableProject<L extends EncodedRaster, P extends { layers: readonly L[]; resized: boolean }>({
  resized: _resized,
  ...project
}: P) {
  const layers = [];
  for (const { originalRaster, ...layer } of project.layers)
    layers.push({
      ...(await portableRaster(layer)),
      ...(originalRaster ? { originalRaster: await portableRaster(originalRaster) } : {}),
    });
  return { ...project, layers };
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
