import * as Y from 'yjs';
import { SharedRoomFailure } from './room-api';
import { encodeRoomBytes } from './room-bytes';
import { documentV3CorrectionRoot, readDocumentV3 } from './document-v3-read';
import { initializeDocumentV3Corrections } from './document-v3-correction-command';
import { initialRoomDocumentV2 } from './room-project-document-v2';
import { readRoomV3State, type RoomV3State } from './room-v3-state';
import { admitV3Checkpoint, type V3CheckpointDraft } from './room-v3-checkpoint-draft';
import { liveCheckpointEntries } from './room-v3-checkpoint-shape';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import type { CorrectionProjection } from './document-v3-projection';
import type { RoomAssetInput } from './room-project-types';
import type { DocumentV2Layer } from './document-v2-types';

// Capture the receiver's admitted raw projection, never the corrected display.
export async function prepareV3Checkpoint(options: {
  identity: RoomV3DraftIdentity;
  state: RoomV3State;
  projection: CorrectionProjection;
  retained?: { state: RoomV3State; projection: CorrectionProjection };
  id: string;
  stage: (input: RoomAssetInput) => Promise<string>;
  assertCurrent: () => void;
}): Promise<V3CheckpointDraft> {
  const { identity, assertCurrent, retained } = options;
  const projection = retained?.projection ?? options.projection;
  assertCurrent();
  const state = readRoomV3State(options.state, {
    ...identity,
    epoch: options.state.epoch,
    revision: options.state.revision,
  });
  if (state.member.role === 'viewer' || (!retained && state.member.role !== 'owner'))
    throw new SharedRoomFailure('access');
  const source = retained?.state ?? state;
  if (retained && (source.epoch >= state.epoch || source.revision >= state.revision))
    throw new SharedRoomFailure('generation');
  const snapshot = projection.snapshot,
    raster = snapshot.raster;
  const { width, height } = raster.header;
  if (
    raster.epoch !== source.epoch ||
    projection.raster.epoch !== source.epoch ||
    projection.raster.width !== width ||
    projection.raster.height !== height
  )
    throw new SharedRoomFailure('generation');
  const pixels = new Map(projection.raster.layers.map((layer) => [layer.id, layer.pixels]));
  const dirty = new Set(raster.operations.map((operation) => operation.layerId));
  const layers: DocumentV2Layer[] = [];
  for (const layer of raster.layers) {
    if (layer.deleted) continue;
    const raw = pixels.get(layer.id);
    if (!raw || raw.length !== width * height * 4) throw new SharedRoomFailure('operation');
    const asset = dirty.has(layer.id) ? await options.stage({ kind: 'rgba', width, height, bytes: raw }) : layer.asset;
    assertCurrent();
    layers.push({ ...layer, asset, object: raster.objects.get(layer.id) ?? null });
  }
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, initialRoomDocumentV2(raster.header, layers, state.epoch + 1));
    initializeDocumentV3Corrections(doc);
    for (const [key, entry] of liveCheckpointEntries(snapshot))
      doc.getMap(documentV3CorrectionRoot).set(key, structuredClone(entry));
    readDocumentV3(doc);
    const bytes = Y.encodeStateAsUpdate(doc);
    if (bytes.length > 524_288) throw new SharedRoomFailure('limit');
    const draft: V3CheckpointDraft = {
      ...identity,
      version: 1,
      base: state.update,
      ...(retained ? { retained: { epoch: source.epoch, revision: source.revision, update: source.update } } : {}),
      request: {
        v: 1,
        id: options.id,
        expectedEpoch: state.epoch,
        expectedRevision: state.revision,
        reason: retained ? 'restore' : 'checkpoint',
        retainPrevious: true,
        update: encodeRoomBytes(bytes),
      },
    };
    assertCurrent();
    return admitV3Checkpoint(draft, identity).draft;
  } finally {
    doc.destroy();
  }
}
