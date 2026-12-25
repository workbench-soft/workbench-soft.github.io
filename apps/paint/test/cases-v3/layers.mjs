import { assert, successful, cloneDoc, change, inviteMember } from '../helpers.mjs';
import { roots, envelope } from '../v2-document.mjs';
import { initializeV3, send, state } from '../v3-fixture.mjs';

export function layerBody(current, action, extra = {}) {
  const doc = cloneDoc(current);
  try {
    const update = change(doc, () => action(doc.getMap(roots.layers), doc));
    return envelope(doc, update, { expectedRevision: current.revision, ...extra });
  } finally {
    doc.destroy();
  }
}
const read = (current, id) => {
  const doc = cloneDoc(current);
  try {
    return doc.getMap(roots.layers).get(id).toJSON();
  } finally {
    doc.destroy();
  }
};

export async function run(t, { service }) {
  await t.test('v3 admits one layer edit for a writer and replays its receipt', async () => {
    const f = await initializeV3(service);
    try {
      const viewer = await inviteMember(service, f, 'viewer');
      const editor = await inviteMember(service, f, 'editor');
      for (const [field, value] of Object.entries({ name: 'Sky', opacity: 0.5, blend: 'multiply', visible: false })) {
        const current = await state(service, f);
        const body = layerBody(current, (layers) => layers.get(f.layerId).set(field, value));
        assert.equal((await send(service, f, body, viewer.token)).status, 403);
        assert.equal((await send(service, f, { ...body, expectedRevision: undefined })).status, 409);
        assert.equal((await send(service, f, { ...body, expectedRevision: current.revision - 1 })).status, 409);
        const ack = await successful(await send(service, f, body, editor.token));
        assert.equal(ack.revision, current.revision + 1);
        assert.deepEqual(await successful(await send(service, f, body, editor.token)), ack);
        const after = await state(service, f);
        assert.equal(after.revision, ack.revision);
        assert.equal(read(after, f.layerId)[field], value);
      }
    } finally {
      f.doc.destroy();
    }
  });

  await t.test('v3 refuses a protected field of a locked layer until it is unlocked', async () => {
    const f = await initializeV3(service, { locked: true });
    try {
      const set = (field, value) => (layers) => layers.get(f.layerId).set(field, value);
      let current = await state(service, f);
      for (const action of [set('name', 'Other'), set('opacity', 0.2), set('blend', 'screen')])
        assert.equal((await send(service, f, layerBody(current, action))).status, 403);
      await successful(await send(service, f, layerBody(current, set('visible', false))));
      current = await state(service, f);
      await successful(await send(service, f, layerBody(current, set('locked', false))));
      current = await state(service, f);
      await successful(await send(service, f, layerBody(current, set('name', 'Other'))));
    } finally {
      f.doc.destroy();
    }
  });
}
