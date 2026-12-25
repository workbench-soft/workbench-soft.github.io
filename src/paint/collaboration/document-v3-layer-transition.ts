import { sameDocumentV2Operation } from './document-v2-operation-equality';
import { addedCorrection, addedLayers } from './document-v3-layer-added';
import {
  changedLayerFields,
  requireLayerWriter,
  type LayerChange,
  type LayerEditBasis,
  type LayerEditSnapshot,
  type LayerWriter,
} from './document-v3-layer-fields';

/** A merge adds one layer and deletes 2. Its Redo restores one and deletes 2. */
const maxLifecycleChanges = 3;

function requireSameArtwork(before: LayerEditBasis, after: LayerEditBasis) {
  if (
    before.epoch !== after.epoch ||
    JSON.stringify(before.header) !== JSON.stringify(after.header) ||
    before.operations.length !== after.operations.length ||
    before.operations.some((operation, index) => !sameDocumentV2Operation(operation, after.operations[index]!))
  )
    throw new Error('Layer edits cannot mix raster edits.');
}

function requireSingleEdit(changes: readonly LayerChange[], added: number) {
  const lifecycle = changes.filter(({ field }) => field === 'deleted').length;
  const properties = changes.filter(({ field }) => field !== 'deleted' && field !== 'order');
  const supported = properties.length
    ? properties.length === changes.length && properties.every(({ layerId }) => layerId === changes[0]!.layerId)
    : changes.length > 0 && added <= 1 && lifecycle <= maxLifecycleChanges;
  if (!supported) throw new Error('Unsupported layer edit.');
}

// Both the client and the Worker run this on their own copies. Field identities
// come from Yjs, so a rewrite with an equal value counts as a change.
export function admitV3LayerEdit(
  before: LayerEditSnapshot,
  after: LayerEditSnapshot,
  writer: LayerWriter,
  expectedRevision: unknown,
  requestId: unknown,
) {
  requireLayerWriter(writer, expectedRevision);
  requireSameArtwork(before.raster, after.raster);
  const added = addedLayers(before, after, writer);
  const changes = [...added, ...changedLayerFields(before, after)];
  requireSingleEdit(changes, added.length);
  return { changes, correction: addedCorrection(before, after, added, writer, requestId) };
}
