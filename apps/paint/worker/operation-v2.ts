import type * as Y from 'yjs';
import type { DocumentV2Operation } from '../../../src/paint/collaboration/document-v2-types';
import { hash } from './bytes';
export function orderedItems(array: Y.Array<DocumentV2Operation>) {
  const result = new Map<string, { identity: string; operation: DocumentV2Operation }>();
  for (let item = array._start; item; item = item.right)
    if (!item.deleted) {
      const current = item;
      item.content.getContent().forEach((operation, offset) =>
        result.set(operation.id, {
          identity: `${current.id.client}:${current.id.clock + offset}`,
          operation,
        }),
      );
    }
  return result;
}
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, canonical(item)]),
    );
  return value;
}
export async function operationFingerprint(operation: DocumentV2Operation) {
  if (operation.kind === 'result') return hash(JSON.stringify(canonical(operation)));
  const header = new TextEncoder().encode(
    JSON.stringify({
      id: operation.id,
      author: operation.author,
      epoch: operation.epoch,
      layerId: operation.layerId,
      kind: operation.kind,
      patch: {
        pixelCount: operation.patch.pixelCount,
        runs: operation.patch.runs.map((run) => ({ start: run.start, length: run.rgba.length })),
      },
    }),
  );
  const bytes = new Uint8Array(header.length + operation.patch.runs.reduce((sum, run) => sum + run.rgba.length, 0));
  bytes.set(header);
  let offset = header.length;
  for (const run of operation.patch.runs) {
    bytes.set(run.rgba, offset);
    offset += run.rgba.length;
  }
  return hash(bytes);
}
