import type { DocumentV2Header, DocumentV2Layer, DocumentV2Operation } from './document-v2-types';
import { layerFields, layerItemKey, type LayerField } from './document-v3-layer-items';
import { sameDocumentV2Operation } from './document-v2-operation-equality';
import { v2Uuid } from './document-v2-object';

type Basis = {
  epoch: number;
  header: DocumentV2Header;
  layers: readonly DocumentV2Layer[];
  operations: readonly DocumentV2Operation[];
};
type Snapshot = { raster: Basis; items: ReadonlyMap<string, string> };
export type LayerWriter = { memberId: string; role: 'owner' | 'editor' | 'viewer'; revision: number };
export type LayerValue = string | number | boolean;
export type LayerChange = {
  layerId: string;
  field: LayerField;
  before: LayerValue;
  after: LayerValue;
  oldItem: string;
  newItem: string;
};

export type LayerFieldEdit = { layerId: string; field: LayerField; value: LayerValue };

const protectedFields = new Set<LayerField>(['name', 'opacity', 'blend', 'deleted']);
/** A locked layer can still be unlocked, hidden and moved past. */
export const canEditLayerField = (layer: DocumentV2Layer, field: LayerField) =>
  !layer.deleted && !(layer.locked && protectedFields.has(field));
const immutable = ({ asset, createdBy, object }: DocumentV2Layer) => JSON.stringify([asset, createdBy, object]);

export function requireLayerWriter(writer: LayerWriter, expectedRevision: unknown) {
  if (!v2Uuid(writer.memberId) || (writer.role !== 'owner' && writer.role !== 'editor'))
    throw new Error('Layer writer denied.');
  if (!Number.isSafeInteger(writer.revision) || writer.revision < 1 || expectedRevision !== writer.revision)
    throw new Error('Layer revision conflict.');
}

function requireSameArtwork(before: Basis, after: Basis) {
  if (
    before.epoch !== after.epoch ||
    JSON.stringify(before.header) !== JSON.stringify(after.header) ||
    before.operations.length !== after.operations.length ||
    before.operations.some((operation, index) => !sameDocumentV2Operation(operation, after.operations[index]!))
  )
    throw new Error('Layer edits cannot mix raster edits.');
}

// Both the client and the Worker run this on their own copies. Field identities
// come from Yjs, so a rewrite with an equal value counts as a change.
export function admitV3LayerEdit(before: Snapshot, after: Snapshot, writer: LayerWriter, expectedRevision: unknown) {
  requireLayerWriter(writer, expectedRevision);
  requireSameArtwork(before.raster, after.raster);
  const current = new Map(after.raster.layers.map((layer) => [layer.id, layer]));
  if (current.size !== before.raster.layers.length) throw new Error('Unsupported layer edit.');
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
      if (layer.deleted || layer[field] === next[field]) throw new Error('Unsupported layer edit.');
      if (!canEditLayerField(layer, field)) throw new Error('Layer target locked.');
      changes.push({ layerId: layer.id, field, before: layer[field], after: next[field], oldItem, newItem });
    }
  }
  const ordering = changes.length > 0 && changes.every((change) => change.field === 'order');
  const property =
    new Set(changes.map((change) => change.layerId)).size === 1 &&
    changes.every(({ field }) => field !== 'order' && field !== 'deleted');
  if (!ordering && !property) throw new Error('Unsupported layer edit.');
  return changes;
}
