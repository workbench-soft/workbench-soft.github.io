import type * as Y from 'yjs';
import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { readDocumentV2 } from './document-v2-read';
import { validateDocumentV2Operation } from './document-v2-schema';
import { documentV2Roots } from './document-v2-types';
import type { DocumentV2History } from './document-v2-history';
import type { RasterPatch } from './shared-raster';
import { sharedRasterTools } from './tool-access';

export function connectDocumentV2RasterCommits(options: {
  target: EventTarget;
  doc: Y.Doc;
  history: DocumentV2History;
  author: () => string;
  allowed: () => boolean;
  failed: (error: unknown) => void;
}) {
  let stop: (() => void) | undefined;
  const cancel = awaitPaintPort(
    options.target,
    'raster-commits',
    (port: {
      subscribe: (
        listener: (commit: { kind: string; layerKey?: string; rasterizedText: boolean; patch: RasterPatch }) => void,
      ) => () => void;
    }) => {
      stop = port.subscribe((commit) => {
        try {
          if (
            !options.allowed() ||
            (!sharedRasterTools.has(commit.kind) && commit.kind !== 'clone') ||
            commit.rasterizedText
          )
            throw new Error('This edit requires a prepared shared result.');
          const snapshot = readDocumentV2(options.doc);
          const layer = snapshot.layers.find((entry) => entry.id === commit.layerKey);
          const object = layer ? snapshot.objects.get(layer.id) : null;
          if (!layer || layer.deleted || !layer.visible || layer.locked || object?.text || object?.originalRaster)
            throw new Error('The shared layer cannot accept a plain raster commit.');
          if (!commit.patch.runs.length) return;
          const operation = validateDocumentV2Operation(
            {
              id: crypto.randomUUID(),
              author: options.author(),
              epoch: snapshot.epoch,
              layerId: layer.id,
              kind: 'patch',
              patch: structuredClone(commit.patch),
            },
            snapshot.header,
            snapshot.epoch,
          );
          options.history.transact(() => options.doc.getArray(documentV2Roots.raster).push([operation]));
        } catch (error) {
          options.failed(error);
        }
      });
    },
  );
  return () => {
    cancel();
    stop?.();
  };
}
