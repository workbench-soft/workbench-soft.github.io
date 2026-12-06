import { validateLayerObject, v2Keys, v2Object } from './document-v2-object';
import { SharedRoomFailure } from './room-api';
import type { LayerObject } from './document-v2-types';
import type { ShareSourceObject } from './share-source-types';

// The placeholder is local only. Hashing replaces it before a source becomes an initialization document.
export function copyRoomSourceObject(
  value: ShareSourceObject | null | undefined,
  copy: (pixels: Uint8ClampedArray) => Uint8Array,
) {
  if (value == null) return { object: null as LayerObject | null, original: undefined };
  const { originalRaster, ...properties } = v2Object(value);
  if (originalRaster === undefined) return { object: validateLayerObject(properties), original: undefined };
  const input = v2Object(originalRaster);
  v2Keys(input, ['pixels', 'width', 'height', 'bounds', 'matrix']);
  const { pixels, ...metadata } = input;
  const object = validateLayerObject({ ...properties, originalRaster: { ...metadata, asset: '0'.repeat(64) } });
  const source = object!.originalRaster!;
  if (!(pixels instanceof Uint8ClampedArray) || pixels.length !== source.width * source.height * 4)
    throw new SharedRoomFailure('limit');
  return { object, original: copy(pixels) };
}
