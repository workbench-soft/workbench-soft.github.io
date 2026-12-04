import { unionRegion, type DirtyRegion } from '../engine/dirty-region';
import type { SharedCanvasDocument, SharedProjection } from './editor-port';
import type { DocumentV2Snapshot } from './document-v2-read';

// Ordinary appended strokes stay on the sparse dirty-region path. Structural
// changes, removals and concurrent insertions fall back to full ordered replay.
export function fastDocumentV2Projection(
  before: DocumentV2Snapshot,
  document: SharedCanvasDocument,
  next: DocumentV2Snapshot,
) {
  const active = next.layers.filter((layer) => !layer.deleted);
  const displayed = new Map(document.layers.map((layer) => [layer.id, layer]));
  if (
    active.length !== displayed.size ||
    active.some((layer) => {
      const current = displayed.get(layer.id);
      return (
        !current ||
        current.asset !== layer.asset ||
        JSON.stringify(current.object ?? null) !== JSON.stringify(next.objects.get(layer.id))
      );
    }) ||
    before.operations.length > next.operations.length ||
    before.operations.some((operation, index) => next.operations[index]?.id !== operation.id)
  )
    return null;
  const added = next.operations.slice(before.operations.length);
  if (added.some((operation) => operation.kind !== 'patch')) return null;
  const { width, height } = document;
  const regions = new Map<string, DirtyRegion>();
  for (const operation of added) {
    if (operation.kind !== 'patch') return null;
    const layer = displayed.get(operation.layerId);
    if (!layer) continue;
    for (const run of operation.patch.runs) {
      layer.pixels.set(run.rgba, run.start * 4);
      const end = run.start + run.rgba.length / 4 - 1,
        top = Math.floor(run.start / width),
        bottom = Math.floor(end / width);
      const area =
        top === bottom
          ? { x: run.start % width, y: top, w: end - run.start + 1, h: 1 }
          : { x: 0, y: top, w: width, h: bottom - top + 1 };
      regions.set(layer.id, unionRegion(regions.get(layer.id), area));
    }
  }
  const updates: SharedProjection[] = [...regions].map(([layerId, region]) => {
    const pixels = new Uint8ClampedArray(region.w * region.h * 4),
      source = displayed.get(layerId)!.pixels;
    for (let row = 0; row < region.h; row++) {
      const offset = ((region.y + row) * width + region.x) * 4;
      pixels.set(source.subarray(offset, offset + region.w * 4), row * region.w * 4);
    }
    return { layerId, region, pixels };
  });
  const layers = active.map(({ deleted: _deleted, createdBy: _creator, object: _object, ...layer }) => ({
    ...displayed.get(layer.id)!,
    ...layer,
  }));
  return { document: { ...document, width, height, layers }, updates, layers: active };
}
