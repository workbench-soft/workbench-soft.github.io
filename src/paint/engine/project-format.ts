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

type PortableLayer<L extends EncodedRaster> = Omit<L, 'png' | 'pixelId' | 'originalRaster'> & {
  png: string;
  originalRaster?: PortableLayer<EncodedRaster>;
};

async function portableLayer<L extends EncodedRaster>(layer: L): Promise<PortableLayer<L>> {
  const { originalRaster, pixelId: _pixelId, png, ...rest } = layer;
  return {
    ...rest,
    png: (await prepareRetainedPng(png)).url,
    ...(originalRaster ? { originalRaster: await portableLayer(originalRaster) } : {}),
  } as PortableLayer<L>;
}

// A project file is a recovery snapshot with inline PNGs and without its session-only pixel IDs.
export async function portableProject<P extends { layers: readonly EncodedRaster[]; resized: boolean }>({
  layers: inputLayers,
  resized: _resized,
  ...project
}: P): Promise<Omit<P, 'layers' | 'resized'> & { layers: PortableLayer<P['layers'][number]>[] }> {
  const layers: PortableLayer<P['layers'][number]>[] = [];
  for (const layer of inputLayers) layers.push(await portableLayer(layer));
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
