import { Y, secret, successful, randomUUID, b64, cloneDoc, change } from './helpers.mjs';
import { document, layer, envelope } from './v2-document.mjs';

export const root = 'paint:corrections:v3';
export const versionHeaders = { 'X-Paint-Document-Version': '3' };
export const reservation = () => ({
  v: 1,
  room: secret().slice(0, 32),
  token: secret(),
  name: 'Corrections',
  documentVersion: 3,
});
export function negotiated(service) {
  return {
    ...service,
    get runtime() {
      return service.runtime;
    },
    request(path, options = {}) {
      return service.request(path, { ...options, headers: { ...versionHeaders, ...options.headers } });
    },
  };
}
export async function initializeV3(service, layerOptions = {}) {
  const reserve = reservation();
  const data = await successful(await service.request('/rooms', { method: 'POST', json: reserve }), 201);
  const layerId = secret().slice(0, 32);
  const doc = document(1, 8, 8, [layer(layerId, data.member.id, null, layerOptions)]);
  doc.getMap(root).set('schema', 1);
  const f = { data, doc, layerId, ownerToken: reserve.token, path: '/rooms/' + reserve.room };
  await successful(
    await service.request(f.path + '/initialize', {
      method: 'POST',
      token: f.ownerToken,
      json: { v: 1, id: randomUUID(), epoch: 1, update: b64(Y.encodeStateAsUpdate(doc)) },
    }),
  );
  return f;
}
export function stack(exposure = 1, asset) {
  const values = Object.fromEntries(
    [
      'exposure',
      'brightness',
      'contrast',
      'highlights',
      'shadows',
      'whites',
      'blacks',
      'temperature',
      'tint',
      'saturation',
      'vibrance',
    ].map((key) => [key, key === 'exposure' ? exposure : 0]),
  );
  return {
    version: 3,
    records: [
      {
        id: 'a'.repeat(32),
        enabled: true,
        recipe: { version: 1, strength: 100, values },
        ...(asset ? { mask: { format: 'alpha8-rgba-v1', asset, x: 0, y: 0, width: 2, height: 2 } } : {}),
      },
    ],
  };
}
export async function state(service, f, token = f.ownerToken) {
  return successful(await service.request(f.path + '/state', { token }));
}
export function edit(current, target, entry, extra = {}) {
  const doc = cloneDoc(current);
  try {
    const update = change(doc, () => doc.getMap(root).set(target, entry));
    return envelope(doc, update, { expectedRevision: current.revision, ...extra });
  } finally {
    doc.destroy();
  }
}
export const entry = (author, stack, id = randomUUID()) => ({ id, author, stack });
export function send(service, f, body, token = f.ownerToken) {
  return service.request(f.path + '/commits', { method: 'POST', token, json: body });
}
export function value(current, key) {
  const doc = cloneDoc(current);
  try {
    return doc.getMap(root).get(key);
  } finally {
    doc.destroy();
  }
}
