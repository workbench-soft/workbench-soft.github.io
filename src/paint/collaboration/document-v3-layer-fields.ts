import type { DocumentV2Header, DocumentV2Layer, DocumentV2Operation } from './document-v2-types';
import type { CorrectionEntry } from './document-v3-correction-schema';
import { layerFields, layerItemKey, type LayerField } from './document-v3-layer-items';
import { v2Uuid } from './document-v2-object';

export type LayerEditBasis = {
  epoch: number;
  header: DocumentV2Header;
  layers: readonly DocumentV2Layer[];
  operations: readonly DocumentV2Operation[];
};
export type LayerEditSnapshot = {
  raster: LayerEditBasis;
  entries: ReadonlyMap<string, CorrectionEntry>;
  items: ReadonlyMap<string, string>;
};
export type LayerWriter = { memberId: string; role: 'owner' | 'editor' | 'viewer'; revision: number };
export type LayerValue = string | number | boolean;
export type LayerFieldEdit = { layerId: string; field: LayerField; value: LayerValue };
export type LayerChange = {
  layerId: string;
  field: LayerField;
  before: LayerValue;
  after: LayerValue;
  oldItem: string;
  newItem: string;
};

const protectedFields = new Set<LayerField>(['name', 'opacity', 'blend', 'deleted']);
/** A locked layer can still be unlocked, hidden and moved past. A deleted one can only come back. */
export const canEditLayerField = (layer: DocumentV2Layer, field: LayerField) =>
  layer.deleted ? field === 'deleted' : !(layer.locked && protectedFields.has(field));
const immutable = ({ asset, createdBy, object }: DocumentV2Layer) => JSON.stringify([asset, createdBy, object]);

export function requireLayerWriter(writer: LayerWriter, expectedRevision: unknown) {
  if (!v2Uuid(writer.memberId) || (writer.role !== 'owner' && writer.role !== 'editor'))
    throw new Error('Layer writer denied.');
  if (!Number.isSafeInteger(writer.revision) || writer.revision < 1 || expectedRevision !== writer.revision)
    throw new Error('Layer revision conflict.');
}

/** Each editable field with a new Yjs identity. A rewrite with an equal value is refused. */
export function changedLayerFields(before: LayerEditSnapshot, after: LayerEditSnapshot) {
  const current = new Map(after.raster.layers.map((layer) => [layer.id, layer]));
  const changes: LayerChange[] = [];
  for (const layer of before.raster.layers) {
    const next = current.get(layer.id);
    if (!next || before.items.get(layer.id) !== after.items.get(layer.id) || immutable(layer) !== immutable(next))
      throw new Error('An immutable layer was replaced.');
    for (const field of layerFields) {
      const key = layerItemKey(layer.id, field);
      const oldItem = before.items.get(key)!;
      const newItem = after.items.get(key)!;
      if (oldItem === newItem) continue;
      if (layer[field] === next[field]) throw new Error('Unsupported layer edit.');
      if (!canEditLayerField(layer, field)) throw new Error('Layer target locked.');
      changes.push({ layerId: layer.id, field, before: layer[field], after: next[field], oldItem, newItem });
    }
  }
  return changes;
}
