import * as Y from 'yjs';
import { readDocumentV2 } from './document-v2-read';
import { documentV3CorrectionRoot } from './document-v3-read';
import { initializeDocumentV3Corrections } from './document-v3-correction-command';
import { captureRoomSourceV2 } from './room-project-source-v2';
import { stageSharedCorrections } from './shared-correction-codec';
import { encodeInitial } from './room-v3-initial-author';
import type { V3ShareSource } from './room-v3-membership-types';
import type { CorrectionEntry } from './document-v3-correction-schema';
import type { StoredRoomAsset } from './room-storage-types';

// Capture all recipes and raster bytes before any asynchronous hashing.
export async function captureRoomSourceV3(source: V3ShareSource, id: string, author: string) {
  const corrections = structuredClone(source.layers.map((layer) => layer.colorCorrection));
  const composition = structuredClone(source.compositionCorrection);
  const captured = await captureRoomSourceV2(
    {
      width: source.width,
      height: source.height,
      layers: source.layers.map(({ colorCorrection: _correction, ...layer }) => layer),
    },
    id,
    author,
  );
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, captured.document);
    const raster = readDocumentV2(doc);
    initializeDocumentV3Corrections(doc);
    const root = doc.getMap(documentV3CorrectionRoot);
    async function install(
      key: string,
      target: 'layer' | 'composition',
      value: NonNullable<(typeof corrections)[number]>,
    ) {
      const stack = await stageSharedCorrections(
        value,
        raster.header,
        target,
        async ({ ref, bytes }) => {
          const asset: StoredRoomAsset = {
            id: id + ':' + ref.asset,
            roomId: id,
            digest: ref.asset,
            kind: 'rgba',
            width: ref.width,
            height: ref.height,
            bytes,
          };
          if (!captured.assets.has(ref.asset)) captured.assets.set(ref.asset, asset);
        },
        () => {},
      );
      root.set(key, { id: crypto.randomUUID(), author, stack } satisfies CorrectionEntry);
    }
    for (const [index, layer] of raster.layers.entries()) {
      const correction = corrections[index];
      if (correction) await install('layer:' + layer.id, 'layer', correction);
    }
    if (composition) await install('composition', 'composition', composition);
    return { document: encodeInitial(doc), assets: captured.assets };
  } finally {
    doc.destroy();
  }
}
