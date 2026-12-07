import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { compareLayers, layerCapacity } from './layer-metadata';
import { documentV2Assets } from './document-v2-assets';
import { validateDocumentV2Header, validateDocumentV2Layer, validateDocumentV2Operation } from './document-v2-schema';
import { documentV2Limits, documentV2Roots, type DocumentV2Layer } from './document-v2-types';

// These roots are a separate document generation. A v1 document is never upgraded
// by mixing roots or interpreting old patches against new dimensions.
function readRasterDocument(doc: Y.Doc, roots: readonly string[]) {
  if ([...doc.share.keys()].some((key) => !roots.includes(key)) || doc.store.pendingStructs || doc.store.pendingDs)
    throw new TypeError('Shared document has unsupported or incomplete structures.');
  const metadata = doc.getMap(documentV2Roots.metadata);
  const layerMap = doc.getMap<Y.Map<unknown>>(documentV2Roots.layers);
  const raster = doc.getArray(documentV2Roots.raster);
  if (
    metadata._start ||
    layerMap._start ||
    raster._map.size ||
    metadata.size !== 2 ||
    !metadata.has('header') ||
    !metadata.has('epoch')
  )
    throw new TypeError('Shared document roots are malformed.');
  const header = validateDocumentV2Header(metadata.get('header'));
  const epoch = metadata.get('epoch');
  if (!Number.isSafeInteger(epoch) || (epoch as number) < 1) throw new TypeError('Invalid shared document epoch.');
  if (!layerMap.size || layerMap.size > documentV2Limits.layerRecords)
    throw new RangeError('Shared layer records exceed their resource bounds.');
  const layers: DocumentV2Layer[] = [];
  for (const [id, fields] of layerMap) {
    if (!(fields instanceof Y.Map) || fields._start || fields.size !== 10)
      throw new TypeError('Shared layer fields are malformed.');
    layers.push(validateDocumentV2Layer({ ...fields.toJSON(), id }));
  }
  layers.sort(compareLayers);
  const active = layers.filter((layer) => !layer.deleted);
  if (!active.length || active.length > layerCapacity(header))
    throw new RangeError('Shared active layers exceed their resource bounds.');
  const layerIds = new Set(layers.map((layer) => layer.id));
  const operationIds = new Set<string>();
  let bytes = 0,
    runs = 0;
  const operations = raster.toArray().map((value) => {
    const operation = validateDocumentV2Operation(value, header, epoch as number);
    if (!layerIds.has(operation.layerId) || operationIds.has(operation.id))
      throw new TypeError('Shared operation has an unknown layer or duplicate identity.');
    operationIds.add(operation.id);
    if (operation.kind === 'patch')
      for (const run of operation.patch.runs) {
        bytes += run.rgba.length;
        runs++;
      }
    return structuredClone(operation);
  });
  if (operations.length > limits.operations || bytes > limits.rasterBytes || runs > 65_536)
    throw new RangeError('Shared operations exceed their resource bounds.');
  let structures = 0,
    clocks = 0;
  for (const entries of doc.store.clients.values()) {
    structures += entries.length;
    for (const item of entries) clocks += item.length;
  }
  if (
    doc.store.clients.size > 512 ||
    structures > 65_536 ||
    clocks > 1_000_000 ||
    Y.encodeStateAsUpdate(doc).length > limits.documentBytes
  )
    throw new RangeError('Shared document exceeds its resource bounds.');
  return {
    version: 2 as const,
    epoch: epoch as number,
    header,
    layers,
    operations,
    ...documentV2Assets(header, layers, operations),
  };
}
export function readDocumentV2(doc: Y.Doc) {
  return readRasterDocument(doc, Object.values(documentV2Roots));
}

// Only the explicitly versioned reader may admit the additional correction root.
export function readDocumentV3Raster(doc: Y.Doc) {
  return readRasterDocument(doc, [...Object.values(documentV2Roots), 'paint:corrections:v3']);
}
export type DocumentV2Snapshot = ReturnType<typeof readDocumentV2>;
