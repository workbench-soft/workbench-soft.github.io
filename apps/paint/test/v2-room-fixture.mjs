import { Y, secret, successful, digest, randomUUID, b64, cloneDoc } from './helpers.mjs';
import { document, layer, envelope } from './v2-document.mjs';
export const assetId = (bytes, width, height, kind = 'rgba') =>
  digest(`paint-asset-v2:${kind}:${width}:${height}:${digest(bytes)}`);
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
export async function commitV2(service, f, doc, update, extra = {}, token = f.ownerToken) {
  const body = envelope(doc, update, extra);
  const response = await service.request(f.path + '/commits', { method: 'POST', token, json: body });
  return { body, response };
}
