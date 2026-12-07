import { limits } from '../../../apps/paint/src/protocol';
import { layerCapacity, validateProperties } from './layer-metadata';
import { validateDocumentV2Header } from './document-v2-schema';
import { SharedRoomFailure } from './room-api';
import { copyRoomSourceObject } from './room-project-source-object';
import type { ShareSource } from './share-source-types';

// Capture every value synchronously before hashing can yield to another editor command.
export function copyRoomSourceV2(source: ShareSource) {
  if (source.compositionCorrection || source.layers?.some((layer) => layer.colorCorrection))
    throw new SharedRoomFailure('operation');
  const header = validateDocumentV2Header({ version: 1, width: source.width, height: source.height });
  if (!Array.isArray(source.layers) || !source.layers.length || source.layers.length > layerCapacity(header))
    throw new SharedRoomFailure('limit');
  const copies = new Map<Uint8ClampedArray, Uint8Array>();
  let copiedPixels = 0;
  const copy = (pixels: Uint8ClampedArray) => {
    const existing = copies.get(pixels);
    if (existing) return existing;
    copiedPixels += pixels.length / 4;
    if (copiedPixels > limits.layerPixels) throw new SharedRoomFailure('limit');
    const result = new Uint8Array(pixels);
    copies.set(pixels, result);
    return result;
  };
  const layers = source.layers.map((layer) => {
    const properties = validateProperties(layer);
    if (!(layer.pixels instanceof Uint8ClampedArray) || layer.pixels.length !== header.width * header.height * 4)
      throw new SharedRoomFailure('limit');
    return {
      id: layer.id,
      order: layer.order,
      properties,
      pixels: copy(layer.pixels),
      ...copyRoomSourceObject(layer.object, copy),
    };
  });
  return { header, layers };
}
