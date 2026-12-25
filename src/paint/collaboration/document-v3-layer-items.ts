import type { DocumentV2Guard } from './document-v2-types';

export type LayerField = DocumentV2Guard['field'];
export const layerFields: readonly LayerField[] = ['name', 'visible', 'locked', 'opacity', 'blend', 'order', 'deleted'];

type Item = { id: { client: number; clock: number }; deleted: boolean } | null | undefined;
type LayerRoot = Iterable<[string, { _item: Item; _map: ReadonlyMap<string, Item> }]>;

export const layerItemKey = (layerId: string, field: LayerField) => layerId + '/' + field;
const identity = (item: Item) => (item && !item.deleted ? item.id.client + ':' + item.id.clock : '');

export const correctionItemKey = (key: string) => 'correction/' + key;

/** Yjs identity of each layer, editable field and correction. An equal value written again gets a new identity. */
export function readDocumentItems(root: LayerRoot, corrections: { _map: ReadonlyMap<string, Item> }) {
  const items = new Map<string, string>();
  for (const [layerId, fields] of root) {
    items.set(layerId, identity(fields._item));
    for (const field of layerFields) items.set(layerItemKey(layerId, field), identity(fields._map.get(field)));
  }
  for (const [key, item] of corrections._map) items.set(correctionItemKey(key), identity(item));
  return items;
}
