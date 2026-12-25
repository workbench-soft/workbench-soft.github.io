import { addedCorrection, addedLayers } from './document-v3-layer-added';
import { appendedResult } from './document-v3-layer-result';
import {
  changedLayerFields,
  requireLayerWriter,
  type LayerChange,
  type LayerEditSnapshot,
  type LayerWriter,
} from './document-v3-layer-fields';

/** A merge adds one layer and deletes 2. Its Redo restores one and deletes 2. */
const maxLifecycleChanges = 3;
/** A lifted selection adds one layer and clears its pixels on the source. */
const maxResultLifecycleChanges = 1;

function requireSingleEdit(changes: readonly LayerChange[], added: number, result: boolean) {
  const lifecycle = changes.filter(({ field }) => field === 'deleted').length;
  const properties = changes.filter(({ field }) => field !== 'deleted' && field !== 'order');
  const supported = properties.length
    ? !result &&
      properties.length === changes.length &&
      properties.every((item) => item.layerId === changes[0]!.layerId)
    : (result || changes.length > 0) &&
      added <= 1 &&
      lifecycle <= (result ? maxResultLifecycleChanges : maxLifecycleChanges);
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
  const result = appendedResult(before, after, writer, requestId);
  const added = addedLayers(before, after, writer);
  const changes = [...added, ...changedLayerFields(before, after)];
  requireSingleEdit(changes, added.length, !!result);
  return { changes, result, correction: addedCorrection(before, after, added, writer, requestId) };
}
