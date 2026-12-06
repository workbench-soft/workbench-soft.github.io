import * as Y from 'yjs';
import { documentV2Roots, type DocumentV2Layer, type DocumentV2Result } from './document-v2-types';
import type { DocumentV2Edit } from './document-v2-editor-types';
import { validateLayerId } from './layer-metadata';

export type StagedDocumentV2Edit = {
  add: DocumentV2Layer[];
  results: DocumentV2Result[];
  remove: string[];
  orders: NonNullable<DocumentV2Edit['orders']>;
};

export function applyStagedDocumentV2(doc: Y.Doc, staged: StagedDocumentV2Edit) {
  const { add, remove, results, orders } = staged;
  const layers = doc.getMap<Y.Map<unknown>>(documentV2Roots.layers);
  const newIds = new Set(add.map((layer) => layer.id));
  if (
    newIds.size !== add.length ||
    add.some((layer) => layers.has(layer.id)) ||
    remove.some((id) => !layers.has(validateLayerId(id)) || layers.get(id)!.get('deleted') !== false) ||
    orders.some((value) => !layers.has(value.id) || layers.get(value.id)!.get('deleted') !== false) ||
    results.some(
      (operation) => !layers.has(operation.layerId) || layers.get(operation.layerId)!.get('deleted') !== false,
    )
  )
    throw new TypeError('Shared result layer identity is no longer current.');
  for (const layer of add) {
    const entry = new Y.Map<unknown>();
    for (const [key, value] of Object.entries(layer)) if (key !== 'id') entry.set(key, structuredClone(value));
    layers.set(layer.id, entry);
  }
  for (const id of remove) layers.get(id)!.set('deleted', true);
  for (const { id, order } of orders) if (layers.get(id)!.get('order') !== order) layers.get(id)!.set('order', order);
  if (results.length) doc.getArray(documentV2Roots.raster).push(structuredClone(results));
}
