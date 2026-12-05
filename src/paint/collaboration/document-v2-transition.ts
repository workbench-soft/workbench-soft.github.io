import type { DocumentV2Operation } from './document-v2-types';
import type { DocumentV2Snapshot } from './document-v2-read';

export function sameDocumentV2Operation(a: DocumentV2Operation, b: DocumentV2Operation) {
  if (a.id !== b.id || a.author !== b.author || a.epoch !== b.epoch || a.layerId !== b.layerId || a.kind !== b.kind)
    return false;
  if (a.kind === 'result' || b.kind === 'result') return JSON.stringify(a) === JSON.stringify(b);
  return (
    a.patch.pixelCount === b.patch.pixelCount &&
    a.patch.runs.length === b.patch.runs.length &&
    a.patch.runs.every((run, index) => {
      const other = b.patch.runs[index]!;
      return (
        run.start === other.start &&
        run.rgba.length === other.rgba.length &&
        run.rgba.every((byte, offset) => byte === other.rgba[offset])
      );
    })
  );
}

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
