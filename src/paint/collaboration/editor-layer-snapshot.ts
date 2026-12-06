import type { SharedCanvasDocument } from './editor-port';
import type { createSharedMetadata } from './shared-metadata';

// Property/order projection can never replace membership, dimensions or bases.
// Those operations need their own revision and asset-generation contract.
export function compatibleSharedLayers(
  initial: SharedCanvasDocument,
  current: ReturnType<ReturnType<typeof createSharedMetadata>['snapshot']>,
) {
  const { header, layers } = current;
  const assets = new Map(initial.layers.map((layer) => [layer.id, layer.asset]));
  if (
    !header ||
    header.version !== 1 ||
    header.width !== initial.width ||
    header.height !== initial.height ||
    layers.length !== assets.size ||
    layers.some((layer) => !assets.has(layer.id) || assets.get(layer.id) !== layer.asset)
  )
    throw new Error('Shared document structure changed. Export your work or leave and rejoin.');
  return layers;
}
