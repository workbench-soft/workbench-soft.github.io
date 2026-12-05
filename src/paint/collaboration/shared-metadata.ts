import * as Y from 'yjs';
import {
  compareLayers,
  layerCapacity,
  validateHeader,
  validateLayer,
  validateLayerId,
  validateProperties,
  type SharedHeader,
  type SharedLayer,
  type LayerProperties,
} from './layer-metadata';

export function createSharedMetadata(doc: Y.Doc, origin?: unknown) {
  const metadata = doc.getMap<SharedHeader>('paint:metadata:v1');
  const layers = doc.getMap<Y.Map<unknown>>('paint:layers:v1');

  function header() {
    const value = metadata.get('header');
    return value === undefined ? null : validateHeader(value);
  }

  function initialize(value: SharedHeader) {
    const next = validateHeader(value);
    if (header()) throw new Error('Shared document already initialized.');
    metadata.set('header', next);
  }

  function read(id: string) {
    const entry = layers.get(validateLayerId(id));
    if (!(entry instanceof Y.Map)) throw new Error('Shared layer does not exist or is malformed.');
    return validateLayer({ ...entry.toJSON(), id } as SharedLayer);
  }

  function list() {
    return Array.from(layers.keys(), read).sort(compareLayers);
  }

  function snapshot() {
    const documentHeader = header();
    const entries = list();
    if ((!documentHeader && entries.length) || (documentHeader && entries.length > layerCapacity(documentHeader)))
      throw new RangeError('Shared document exceeds layer capacity.');
    return { header: documentHeader, layers: entries };
  }

  function add(value: SharedLayer) {
    const layer = validateLayer(value);
    const documentHeader = header();
    if (!documentHeader || layers.size >= layerCapacity(documentHeader))
      throw new RangeError('Shared layer capacity exceeded.');
    if (layers.has(layer.id)) throw new Error('Shared layer ID already exists.');
    const entry = new Y.Map<unknown>();
    for (const [key, field] of Object.entries(layer)) if (key !== 'id') entry.set(key, field);
    layers.set(layer.id, entry);
  }

  function update(id: string, changes: Partial<LayerProperties>) {
    const current = read(id);
    const next = validateProperties({ ...current, ...changes });
    const entry = layers.get(id)!;
    const fields = (Object.keys(next) as (keyof LayerProperties)[]).filter((key) => next[key] !== current[key]);
    if (!fields.length) return false;
    doc.transact(() => {
      for (const key of fields) entry.set(key, next[key]);
    }, origin);
    return true;
  }

  function move(id: string, order: number) {
    const current = read(id);
    const next = validateLayer({ ...current, order });
    if (current.order === next.order) return false;
    doc.transact(() => layers.get(id)!.set('order', next.order), origin);
    return true;
  }

  function remove(id: string) {
    read(id);
    if (layers.size <= 1) throw new Error('Cannot remove the last shared layer.');
    layers.delete(id);
  }

  function subscribe(listener: () => void) {
    const notify = (transaction: Y.Transaction) => {
      for (const type of transaction.changedParentTypes.keys()) {
        if (Object.is(type, metadata) || Object.is(type, layers)) {
          listener();
          break;
        }
      }
    };
    doc.on('afterTransaction', notify);
    return () => doc.off('afterTransaction', notify);
  }

  return { header, initialize, snapshot, add, update, move, remove, subscribe };
}
