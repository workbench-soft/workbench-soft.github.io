import * as Y from 'yjs';
import {
  validateHeader,
  validateLayer,
  layerCapacity,
  type SharedHeader,
  type SharedLayer,
} from '../../../src/paint/collaboration/layer-metadata';
import { limits } from '../src/protocol';
import { exactKeys, fail, object } from './errors';
import type { Asset } from './record';
import { validateOperations } from './schema-raster';

export type DocumentSchema = { header: SharedHeader; layers: SharedLayer[]; assets: Set<string> };
const roots = ['paint:metadata:v1', 'paint:layers:v1', 'paint:raster:v1'];
export function validateDocument(doc: Y.Doc, assets: Record<string, Asset>): DocumentSchema {
  if (
    Array.from(doc.share.keys()).some((key) => !roots.includes(key)) ||
    doc.store.pendingStructs ||
    doc.store.pendingDs
  )
    fail(400, 'unsupported-document');
  const metadata = doc.getMap('paint:metadata:v1');
  const layerMap = doc.getMap<Y.Map<unknown>>('paint:layers:v1');
  const raster = doc.getArray('paint:raster:v1');
  if (metadata._start || layerMap._start || raster._map.size) fail(400, 'unsupported-document');
  if (metadata.size !== 1 || !metadata.has('header')) fail(400, 'invalid-header');
  const raw = object(metadata.get('header'));
  exactKeys(raw, ['version', 'width', 'height']);
  const header = validateHeader(raw);
  if (!layerMap.size || layerMap.size > layerCapacity(header)) fail(413, 'layer-quota');
  const layers: SharedLayer[] = [];
  const references = new Set<string>();
  for (const [id, fields] of layerMap) {
    if (!(fields instanceof Y.Map) || fields._start || fields.size !== 7) fail(400, 'invalid-layer');
    const value = object(fields.toJSON());
    exactKeys(value, ['name', 'visible', 'locked', 'opacity', 'blend', 'asset', 'order']);
    const layer = validateLayer({ ...value, id } as SharedLayer);
    if (layer.asset) {
      const asset = assets[layer.asset];
      if (!asset || asset.width !== header.width || asset.height !== header.height)
        fail(400, 'missing-or-mismatched-asset');
      references.add(layer.asset);
    }
    layers.push(layer);
  }
  validateOperations(raster.toArray(), header, new Set(layers.map((layer) => layer.id)));
  let structures = 0;
  let clocks = 0;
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
    fail(413, 'document-quota');
  return { header, layers, assets: references };
}
export function validateTransition(previous: DocumentSchema, next: DocumentSchema) {
  if (JSON.stringify(previous.header) !== JSON.stringify(next.header)) fail(409, 'unsupported-dimension-change');
  const before = new Map(previous.layers.map((layer) => [layer.id, layer.asset]));
  if (next.layers.length !== before.size || next.layers.some((layer) => !before.has(layer.id)))
    fail(409, 'unsupported-layer-structure');
  if (next.layers.some((layer) => before.get(layer.id) !== layer.asset)) fail(409, 'unsupported-base-change');
  // Existing layer properties/order merge independently through Yjs. No document-wide revision gate.
}
