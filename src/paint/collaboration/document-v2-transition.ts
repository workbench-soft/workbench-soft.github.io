import type { DocumentV2Snapshot } from './document-v2-read';
import { sameDocumentV2Operation } from './document-v2-operation-equality';

export { sameDocumentV2Operation } from './document-v2-operation-equality';

// Lifecycle is a tombstone edit. Identity, immutable bases and object sources
// cannot be smuggled through a normal same-epoch transaction.
export function validateDocumentV2Transition(before: DocumentV2Snapshot, after: DocumentV2Snapshot) {
  if (before.epoch !== after.epoch || JSON.stringify(before.header) !== JSON.stringify(after.header))
    throw new TypeError('Shared document generation changed.');
  const layers = new Map(after.layers.map((layer) => [layer.id, layer]));
  for (const previous of before.layers) {
    const current = layers.get(previous.id);
    if (
      !current ||
      current.asset !== previous.asset ||
      current.createdBy !== previous.createdBy ||
      JSON.stringify(current.object) !== JSON.stringify(previous.object)
    )
      throw new TypeError('An immutable shared layer was replaced.');
  }
  const operations = new Map(before.operations.map((operation) => [operation.id, operation]));
  for (const current of after.operations) {
    const previous = operations.get(current.id);
    if (previous && !sameDocumentV2Operation(previous, current))
      throw new TypeError('An immutable shared operation was replaced.');
  }
}
