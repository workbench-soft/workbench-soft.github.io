import type { DocumentV2Operation } from './document-v2-types';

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
