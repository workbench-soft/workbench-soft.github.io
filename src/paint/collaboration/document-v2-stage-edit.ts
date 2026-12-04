import * as Y from 'yjs';
import type { DocumentV2Capability, DocumentV2Edit, DocumentV2EditKind } from './document-v2-editor-types';
import { stageDocumentV2Object } from './document-v2-stage-object';
import { documentV2Roots, type DocumentV2Layer, type DocumentV2Result } from './document-v2-types';
import { validateDocumentV2Layer, validateDocumentV2Operation } from './document-v2-schema';
import { validateLayerId } from './layer-metadata';
import { v2Hash } from './document-v2-object';
import type { DocumentV2Snapshot } from './document-v2-read';

export async function stageDocumentV2Edit(
  edit: DocumentV2Edit,
  base: DocumentV2Snapshot,
  options: {
    kind: DocumentV2EditKind;
    author: string;
    revision: number | null;
    stage: DocumentV2Capability['stageAsset'];
  },
) {
  if (
    !edit ||
    Object.keys(edit).some((key) => !['add', 'remove', 'results', 'orders'].includes(key)) ||
    [edit.add, edit.remove, edit.results, edit.orders].some((value) => value !== undefined && !Array.isArray(value))
  )
    throw new TypeError('Invalid shared result draft.');
  if (
    (options.kind === 'add' && (edit.remove?.length || edit.results?.length)) ||
    (options.kind === 'delete' && (edit.add?.length || edit.results?.length))
  )
    throw new TypeError('Shared result does not match its reservation.');
  const { width, height } = base.header;
  const add: DocumentV2Layer[] = [],
    results: DocumentV2Result[] = [];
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
  const pixels = (value: Uint8ClampedArray, w: number, h: number) => {
    if (!(value instanceof Uint8ClampedArray) || value.length !== w * h * 4)
      throw new TypeError('Shared result pixels have incorrect dimensions.');
  };
  const asset = async (bytes: Uint8Array | Uint8ClampedArray, width: number, height: number, kind: 'rgba' | 'mask') => {
    const digest = await options.stage({ kind, width, height, bytes });
    if (!v2Hash(digest)) throw new TypeError('Shared result was not stored immutably.');
    return digest;
  };
  for (const input of edit.add ?? []) {
    pixels(input.pixels, width, height);
    const { pixels: bytes, object, ...properties } = input;
    const checked = validateDocumentV2Layer({
      ...properties,
      asset: null,
      deleted: false,
      createdBy: options.author,
      object: null,
    });
    checked.object = await stageDocumentV2Object(object, options.stage);
    checked.asset = bytes.some((byte) => byte !== 0) ? await asset(bytes, width, height, 'rgba') : null;
    add.push(checked);
  }
  for (const input of edit.results ?? []) {
    const { w, h } = input.region;
    pixels(input.pixels, w, h);
    if (
      input.mask &&
      (!(input.mask instanceof Uint8Array) ||
        input.mask.length !== w * h ||
        input.mask.some((byte) => byte !== 0 && byte !== 255))
    )
      throw new TypeError('Shared result mask is not binary.');
    const operation: DocumentV2Result = {
      id: crypto.randomUUID(),
      author: options.author,
      epoch: base.epoch,
      layerId: validateLayerId(input.layerId),
      kind: 'result',
      asset: '0'.repeat(64),
      rect: { ...input.region },
      mask: null,
      object: null,
      basedOnRevision: options.revision!,
    };
    validateDocumentV2Operation(operation, base.header, base.epoch);
    operation.object = await stageDocumentV2Object(input.object, options.stage);
    operation.asset = await asset(input.pixels, w, h, 'rgba');
    operation.mask = input.mask ? await asset(input.mask, w, h, 'mask') : null;
    results.push(operation);
  }
  const apply = (doc: Y.Doc) => {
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
  };
  return { apply, changed: !!(add.length || remove.length || results.length || orders.length) };
}
