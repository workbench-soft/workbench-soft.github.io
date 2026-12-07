import * as Y from 'yjs';
import {
  documentV2Roots as roots,
  documentV2Limits,
  type DocumentV2Operation,
} from '../../../src/paint/collaboration/document-v2-types';
import {
  validateDocumentV2Header,
  validateDocumentV2Layer,
  validateDocumentV2Operation,
} from '../../../src/paint/collaboration/document-v2-schema';
import { layerCapacity } from '../../../src/paint/collaboration/layer-metadata';
import { limits } from '../src/protocol';
import { fail, exactKeys, object } from './errors';
import type { Asset } from './record';
import { v2AssetReferences } from './schema-v2-assets';
import { documentV3CorrectionRoot } from '../../../src/paint/collaboration/document-v3-correction-schema';

function validateRasterDocument(
  doc: Y.Doc,
  available: Record<string, Asset>,
  expectedEpoch: number,
  allowedRoots: readonly string[],
) {
  if (
    Array.from(doc.share.keys()).some((key) => !allowedRoots.includes(key)) ||
    doc.store.pendingStructs ||
    doc.store.pendingDs
  )
    fail(400, 'unsupported-document');
  const metadata = doc.getMap(roots.metadata),
    layerMap = doc.getMap<Y.Map<unknown>>(roots.layers),
    raster = doc.getArray<DocumentV2Operation>(roots.raster);
  if (metadata._start || layerMap._start || raster._map.size || metadata.size !== 2) fail(400, 'unsupported-document');
  exactKeys(metadata.toJSON(), ['header', 'epoch']);
  const header = validateDocumentV2Header(metadata.get('header'));
  const epoch = metadata.get('epoch');
  if (!Number.isSafeInteger(epoch) || epoch !== expectedEpoch || expectedEpoch < 1) fail(409, 'epoch-changed');
  if (!layerMap.size || layerMap.size > documentV2Limits.layerRecords) fail(413, 'layer-quota');
  const layers = [];
  for (const [id, fields] of layerMap) {
    if (!(fields instanceof Y.Map) || fields._start || fields.size !== 10) fail(400, 'invalid-layer');
    layers.push(validateDocumentV2Layer({ ...object(fields.toJSON()), id }));
  }
  const active = layers.filter((layer) => !layer.deleted);
  if (!active.length || active.length > layerCapacity(header)) fail(413, 'layer-quota');
  const layerIds = new Set(layers.map((layer) => layer.id));
  const operations = raster.toArray().map((value) => validateDocumentV2Operation(value, header, expectedEpoch));
  if (operations.length > limits.operations) fail(413, 'operation-quota');
  const ids = new Set<string>();
  let rasterBytes = 0,
    runs = 0;
  for (const op of operations) {
    if (ids.has(op.id) || !layerIds.has(op.layerId)) fail(400, 'invalid-operation-identity');
    ids.add(op.id);
    if (op.kind === 'patch')
      for (const run of op.patch.runs) {
        rasterBytes += run.rgba.length;
        runs++;
      }
  }
  let structures = 0,
    clocks = 0;
  for (const entries of doc.store.clients.values()) {
    structures += entries.length;
    for (const item of entries) clocks += item.length;
  }
  if (
    rasterBytes > limits.rasterBytes ||
    runs > 65_536 ||
    doc.store.clients.size > 512 ||
    structures > 65_536 ||
    clocks > 1_000_000 ||
    Y.encodeStateAsUpdate(doc).length > limits.documentBytes
  )
    fail(413, 'document-quota');
  return {
    epoch: expectedEpoch,
    header,
    layers,
    operations,
    ...v2AssetReferences(header, layers, operations, available),
  };
}
export function validateV2(doc: Y.Doc, available: Record<string, Asset>, expectedEpoch: number) {
  return validateRasterDocument(doc, available, expectedEpoch, Object.values(roots));
}
export function validateV3Raster(doc: Y.Doc, available: Record<string, Asset>, expectedEpoch: number) {
  return validateRasterDocument(doc, available, expectedEpoch, [...Object.values(roots), documentV3CorrectionRoot]);
}
export type V2Schema = ReturnType<typeof validateV2>;
