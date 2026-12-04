import type { DocumentV2Edit, DocumentV2EditKind } from './document-v2-editor-types';
import type { DocumentV2Snapshot } from './document-v2-read';
import { validateLayerId } from './layer-metadata';

export function validateDocumentV2Edit(edit: DocumentV2Edit, base: DocumentV2Snapshot, kind: DocumentV2EditKind) {
  if (
    !edit ||
    Object.keys(edit).some((key) => !['add', 'remove', 'results', 'orders'].includes(key)) ||
    [edit.add, edit.remove, edit.results, edit.orders].some((value) => value !== undefined && !Array.isArray(value))
  )
    throw new TypeError('Invalid shared result draft.');
  if (
    (kind === 'add' && (edit.remove?.length || edit.results?.length)) ||
    (kind === 'delete' && (edit.add?.length || edit.results?.length))
  )
    throw new TypeError('Shared result does not match its reservation.');
  const remove = [...new Set(edit.remove ?? [])];
  if (remove.length !== (edit.remove?.length ?? 0)) throw new TypeError('Duplicate deleted layer identity.');
  const orders = edit.orders ?? [];
  if (
    orders.length > 32 ||
    new Set(orders.map((value) => value.id)).size !== orders.length ||
    orders.some(
      (value) =>
        Object.keys(value).some((key) => !['id', 'order'].includes(key)) ||
        !base.layers.some((layer) => layer.id === validateLayerId(value.id) && !layer.deleted) ||
        !Number.isFinite(value.order) ||
        Math.abs(value.order) > Number.MAX_SAFE_INTEGER ||
        remove.includes(value.id),
    )
  )
    throw new TypeError('Invalid shared layer ordering.');
  return { remove, orders };
}
