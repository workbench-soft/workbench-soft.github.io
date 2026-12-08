import { SharedRoomFailure } from './room-api';
import { correctionKeyTarget, type DocumentV3Snapshot } from './document-v3-read';

// Generation checkpoints may compact operation and tombstone history, but
// may not change the effective layers, source metadata or live recipes.
export function liveCheckpointEntries(snapshot: DocumentV3Snapshot) {
  const active = new Set(snapshot.raster.layers.filter((layer) => !layer.deleted).map((layer) => layer.id));
  return [...snapshot.entries].filter(([key, entry]) => {
    const target = correctionKeyTarget(key);
    return entry.stack && (target.kind === 'composition' || active.has(target.layerId));
  });
}

export function requireCheckpointShape(
  before: DocumentV3Snapshot,
  after: DocumentV3Snapshot,
  nextEpoch = before.raster.epoch + 1,
) {
  const a = before.raster,
    b = after.raster;
  if (
    b.epoch !== nextEpoch ||
    b.epoch <= a.epoch ||
    b.operations.length ||
    b.layers.some((layer) => layer.deleted) ||
    JSON.stringify(a.header) !== JSON.stringify(b.header)
  )
    throw new SharedRoomFailure('generation');
  const metadata = (raster: typeof a) =>
    raster.layers
      .filter((layer) => !layer.deleted)
      .map(({ asset: _asset, object: _object, ...layer }) => ({
        ...layer,
        object: raster.objects.get(layer.id) ?? null,
      }));
  if (JSON.stringify(metadata(a)) !== JSON.stringify(metadata(b))) throw new SharedRoomFailure('conflict');
  const entries = liveCheckpointEntries(before);
  if (
    entries.length !== after.entries.size ||
    entries.some(([key, value]) => JSON.stringify(value) !== JSON.stringify(after.entries.get(key)))
  ) {
    throw new SharedRoomFailure('conflict');
  }
}
