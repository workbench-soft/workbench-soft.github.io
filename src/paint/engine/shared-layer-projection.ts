import type { SharedLayer } from '../collaboration/layer-metadata';

type Layer = {
  id: number;
  layerKey?: string;
  canvas: HTMLCanvasElement;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  blend: string;
  sharedAsset?: string | null;
  sharedOrder?: number;
};

// Metadata changes retain raster surfaces and local layer identities. Validate
// the whole batch before returning a replacement, including its immutable bases.
export function projectSharedLayerMetadata<L extends Layer>(
  current: L[],
  incoming: readonly SharedLayer[],
  blends: ReadonlySet<string>,
) {
  if (!Array.isArray(incoming) || !incoming.length || incoming.length !== current.length)
    throw new Error('Shared layer membership changed.');
  const byKey = new Map(current.map((layer) => [layer.layerKey, layer]));
  const seen = new Set<string>();
  const next = incoming.map((value) => {
    const layer = byKey.get(value?.id);
    if (!layer || seen.has(value.id) || layer.sharedAsset !== value.asset)
      throw new Error('Shared layer identity or immutable base changed.');
    if (
      typeof value.name !== 'string' ||
      !value.name.trim() ||
      value.name.length > 120 ||
      typeof value.visible !== 'boolean' ||
      typeof value.locked !== 'boolean' ||
      !Number.isFinite(value.opacity) ||
      value.opacity < 0 ||
      value.opacity > 1 ||
      !blends.has(value.blend) ||
      !Number.isFinite(value.order) ||
      Math.abs(value.order) > Number.MAX_SAFE_INTEGER
    )
      throw new TypeError('Invalid shared layer metadata.');
    seen.add(value.id);
    const { name, visible, locked, opacity, blend, order } = value;
    if (
      layer.name === name &&
      layer.visible === visible &&
      layer.locked === locked &&
      layer.opacity === opacity &&
      layer.blend === blend &&
      (layer.sharedOrder === undefined || layer.sharedOrder === order)
    )
      return layer;
    return {
      ...layer,
      name,
      visible,
      locked,
      opacity,
      blend,
      ...(layer.sharedOrder === undefined ? {} : { sharedOrder: order }),
    };
  });
  return next.every((layer, index) => layer === current[index]) ? current : next;
}
