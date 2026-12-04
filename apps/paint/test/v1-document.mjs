import { randomBytes } from 'node:crypto';
import { Y, digest, randomUUID, b64, unb64 } from './fixture-bytes.mjs';
import { reserved, successful } from './room-fixture.mjs';
export async function initialized(service, size = { width: 8, height: 8 }) {
  const f = await reserved(service);
  const bytes = new Uint8Array(size.width * size.height * 4).fill(255);
  const asset = digest(bytes);
  await successful(
    await service.request(f.path + '/assets/' + asset, {
      method: 'PUT',
      token: f.ownerToken,
      body: bytes,
      headers: {
        'Content-Type': 'application/vnd.paint.rgba',
        'X-Paint-Width': String(size.width),
        'X-Paint-Height': String(size.height),
      },
    }),
    201,
  );
  const doc = new Y.Doc();
  doc.getMap('paint:metadata:v1').set('header', { version: 1, ...size });
  const layerId = randomBytes(16).toString('hex');
  doc.getMap('paint:layers:v1').set(
    layerId,
    new Y.Map(
      Object.entries({
        name: 'Background',
        visible: true,
        locked: false,
        opacity: 1,
        blend: 'source-over',
        asset,
        order: 0,
      }),
    ),
  );
  const id = randomUUID();
  const update = b64(Y.encodeStateAsUpdate(doc));
  const ack = await successful(
    await service.request(f.path + '/initialize', { method: 'POST', token: f.ownerToken, json: { v: 1, id, update } }),
  );
  return { ...f, bytes, asset, layerId, doc, size, initialize: { v: 1, id, update }, ack };
}
export function cloneDoc(state) {
  const doc = new Y.Doc();
  Y.applyUpdate(doc, unb64(state.update));
  return doc;
}
export function change(doc, action) {
  const before = Y.encodeStateVector(doc);
  doc.transact(action);
  return b64(Y.encodeStateAsUpdate(doc, before));
}
export function stroke(doc, layerId, start = 0, rgba = [255, 0, 0, 255], pixelCount = 64) {
  return change(doc, () =>
    doc
      .getArray('paint:raster:v1')
      .push([{ layerId, patch: { pixelCount, runs: [{ start, rgba: Uint8Array.from(rgba) }] } }]),
  );
}
export const commitBody = (update) => ({ v: 1, type: 'commit', id: randomUUID(), update });
