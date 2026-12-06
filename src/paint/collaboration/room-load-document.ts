import * as Y from 'yjs';
import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { layerCapacity, validateHeader, validateLayer, type SharedLayer } from './layer-metadata';
import { roomKeys, roomObject } from './room-load-values';
import { validateRoomRaster } from './room-load-raster';
import type { RoomDocument } from './room-project-types';

const roots = ['paint:metadata:v1', 'paint:layers:v1', 'paint:raster:v1'];
export function validateRoomDocument(doc: Y.Doc): RoomDocument {
  if ([...doc.share.keys()].some((key) => !roots.includes(key)) || doc.store.pendingStructs || doc.store.pendingDs)
    throw new SharedRoomFailure('operation');
  const metadata = doc.getMap('paint:metadata:v1');
  const layerMap = doc.getMap<Y.Map<unknown>>('paint:layers:v1');
  const raster = doc.getArray('paint:raster:v1');
  if (metadata._start || layerMap._start || raster._map.size || metadata.size !== 1 || !metadata.has('header'))
    throw new SharedRoomFailure('operation');
  const raw = roomObject(metadata.get('header'));
  roomKeys(raw, ['version', 'width', 'height']);
  const header = validateHeader(raw);
  if (!layerMap.size || layerMap.size > layerCapacity(header)) throw new SharedRoomFailure('limit');
  const layers: SharedLayer[] = [];
  const assets = new Set<string>();
  for (const [id, fields] of layerMap) {
    if (!(fields instanceof Y.Map) || fields._start || fields.size !== 7) throw new SharedRoomFailure('operation');
    const value = fields.toJSON();
    roomKeys(value, ['name', 'visible', 'locked', 'opacity', 'blend', 'asset', 'order']);
    const layer = validateLayer({ ...value, id } as SharedLayer);
    if (layer.asset) assets.add(layer.asset);
    layers.push(layer);
  }
  validateRoomRaster(raster.toArray(), header, new Set(layers.map((layer) => layer.id)));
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
    throw new SharedRoomFailure('limit');
  return { header, layers, assets };
}

export function validateRoomTransition(before: RoomDocument, after: RoomDocument) {
  const bases = new Map(before.layers.map((layer) => [layer.id, layer.asset]));
  if (
    JSON.stringify(before.header) !== JSON.stringify(after.header) ||
    after.layers.length !== bases.size ||
    after.layers.some((layer) => !bases.has(layer.id) || bases.get(layer.id) !== layer.asset)
  )
    throw new SharedRoomFailure('operation');
}
