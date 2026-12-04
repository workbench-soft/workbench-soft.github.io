import { Y, randomUUID, change } from './helpers.mjs';
export const roots = { metadata: 'paint:metadata:v2', layers: 'paint:layers:v2', raster: 'paint:raster:v2' };
export const layer = (id, author, asset = null, extra = {}) => ({
  id,
  name: 'Layer',
  visible: true,
  locked: false,
  opacity: 1,
  blend: 'source-over',
  asset,
  order: 0,
  deleted: false,
  createdBy: author,
  object: null,
  ...extra,
});
export function document(epoch, width, height, layers) {
  const doc = new Y.Doc();
  doc.getMap(roots.metadata).set('header', { version: 1, width, height });
  doc.getMap(roots.metadata).set('epoch', epoch);
  for (const { id, ...fields } of layers) doc.getMap(roots.layers).set(id, new Y.Map(Object.entries(fields)));
  doc.getArray(roots.raster);
  return doc;
}
export function patch(doc, layerId, author, start = 0, rgba = [255, 0, 0, 255]) {
  const { width, height } = doc.getMap(roots.metadata).get('header'),
    epoch = doc.getMap(roots.metadata).get('epoch');
  const operation = {
    id: randomUUID(),
    author,
    epoch,
    layerId,
    kind: 'patch',
    patch: { pixelCount: width * height, runs: [{ start, rgba: Uint8Array.from(rgba) }] },
  };
  return { operation, update: change(doc, () => doc.getArray(roots.raster).push([operation])) };
}
export function result(doc, layerId, author, revision, asset, rect, mask = null, object = null) {
  const operation = {
    id: randomUUID(),
    author,
    epoch: doc.getMap(roots.metadata).get('epoch'),
    layerId,
    kind: 'result',
    asset,
    rect,
    mask,
    object,
    basedOnRevision: revision,
  };
  return { operation, update: change(doc, () => doc.getArray(roots.raster).push([operation])) };
}
export const envelope = (doc, update, extra = {}) => ({
  v: 1,
  type: 'commit',
  id: randomUUID(),
  epoch: doc.getMap(roots.metadata).get('epoch'),
  update,
  ...extra,
});
