import { SharedRoomFailure } from './room-api';
import { readDocumentV2 } from './document-v2-read';
import { replayDocumentV2 } from './document-v2-replay';
import type { PreparedRoom } from './room-project-types';
import type { ShareSource } from './share-source-types';

export async function roomGenerationSource(prepared: PreparedRoom, signal?: AbortSignal): Promise<ShareSource> {
  if (!prepared.readAsset) throw new SharedRoomFailure('operation');
  const document = await replayDocumentV2(readDocumentV2(prepared.doc), prepared.readAsset, signal);
  return {
    width: document.width,
    height: document.height,
    layers: document.layers.map((layer) => {
      const { asset: _asset, originalPixels, object, ...properties } = layer;
      const { originalRaster, ...metadata } = object ?? {};
      if (originalRaster && !originalPixels) throw new SharedRoomFailure('operation');
      const { asset: _original, ...original } = originalRaster ?? { asset: '' };
      return {
        ...properties,
        object: object
          ? {
              ...metadata,
              ...(originalRaster
                ? {
                    originalRaster: { ...original, pixels: originalPixels! } as NonNullable<
                      ShareSource['layers'][number]['object']
                    >['originalRaster'],
                  }
                : {}),
            }
          : null,
      };
    }),
  };
}
