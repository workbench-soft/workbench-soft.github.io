import { Y, secret, successful, digest, randomUUID, b64, change, cloneDoc } from './helpers.mjs';
export const roots = { metadata: 'paint:metadata:v2', layers: 'paint:layers:v2', raster: 'paint:raster:v2' };
export const assetId = (bytes, width, height, kind = 'rgba') =>
  digest(`paint-asset-v2:${kind}:${width}:${height}:${digest(bytes)}`);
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
export async function upload(service, f, bytes, width, height, kind = 'rgba') {
  const hash = assetId(bytes, width, height, kind);
  const response = await service.request(f.path + '/assets/' + hash, {
    method: 'PUT',
    token: f.ownerToken,
    body: bytes,
    headers: {
      'Content-Type': kind === 'rgba' ? 'application/vnd.paint.rgba' : 'application/vnd.paint.mask8',
      'X-Paint-Width': String(width),
      'X-Paint-Height': String(height),
      'X-Paint-Content-SHA256': digest(bytes),
    },
  });
  await successful(response, response.status === 200 ? 200 : 201);
  return hash;
}
export async function reserveV2(service) {
  const room = secret().slice(0, 32),
    ownerToken = secret();
  const body = { v: 1, room, token: ownerToken, name: 'Immutable Paint', documentVersion: 2 };
  const data = await successful(await service.request('/rooms', { method: 'POST', json: body }), 201);
  return { room, ownerToken, data, reserve: body, path: '/rooms/' + room };
}
export async function initializeV2(service) {
  const f = await reserveV2(service),
    id = secret().slice(0, 32),
    pixels = new Uint8Array(8 * 8 * 4).fill(255);
  const asset = await upload(service, f, pixels, 8, 8),
    doc = document(1, 8, 8, [layer(id, f.data.member.id, asset)]);
  const initialize = { v: 1, id: randomUUID(), epoch: 1, update: b64(Y.encodeStateAsUpdate(doc)) };
  await successful(
    await service.request(f.path + '/initialize', { method: 'POST', token: f.ownerToken, json: initialize }),
  );
  return { ...f, layerId: id, asset, doc, initialize };
}
export async function stateV2(service, f, token = f.ownerToken) {
  const state = await successful(await service.request(f.path + '/state', { token }));
  return { ...state, doc: cloneDoc(state) };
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
export async function commitV2(service, f, doc, update, extra = {}, token = f.ownerToken) {
  const body = envelope(doc, update, extra);
  const response = await service.request(f.path + '/commits', { method: 'POST', token, json: body });
  return { body, response };
}
export async function renderV2(service, f, doc, layerId, token = f.ownerToken) {
  const size = doc.getMap(roots.metadata).get('header'),
    entry = doc.getMap(roots.layers).get(layerId);
  const get = async (hash) =>
    new Uint8Array(await (await service.request(f.path + '/assets/' + hash, { token })).arrayBuffer());
  const pixels = entry.get('asset') ? await get(entry.get('asset')) : new Uint8Array(size.width * size.height * 4);
  for (const op of doc.getArray(roots.raster).toArray())
    if (op.layerId === layerId) {
      if (op.kind === 'patch') for (const run of op.patch.runs) pixels.set(run.rgba, run.start * 4);
      else {
        const rgba = await get(op.asset),
          mask = op.mask ? await get(op.mask) : null;
        for (let y = 0; y < op.rect.h; y++)
          for (let x = 0; x < op.rect.w; x++) {
            const i = y * op.rect.w + x;
            if (!mask || mask[i])
              pixels.set(rgba.subarray(i * 4, i * 4 + 4), ((y + op.rect.y) * size.width + x + op.rect.x) * 4);
          }
      }
    }
  return pixels;
}
