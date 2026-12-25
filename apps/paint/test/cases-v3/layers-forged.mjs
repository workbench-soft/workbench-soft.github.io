import { Y, assert, successful, randomUUID, secret } from '../helpers.mjs';
import { roots, layer } from '../v2-document.mjs';
import { initializeV3, edit, entry, root, send, stack, state } from '../v3-fixture.mjs';
import { layerBody } from './layers.mjs';

export async function run(t, { service }) {
  await t.test('v3 refuses forged and mixed layer edits', async () => {
    const f = await initializeV3(service);
    try {
      const owner = f.data.member.id;
      const key = 'layer:' + f.layerId;
      await successful(await send(service, f, edit(await state(service, f), key, entry(owner, stack()))));
      const current = await state(service, f);
      const forged = [
        (layers) => layers.get(f.layerId).set('opacity', 1),
        (layers) => layers.get(f.layerId).set('createdBy', randomUUID()),
        (layers) => layers.get(f.layerId).set('object', { text: null }),
        (layers) => layers.get(f.layerId).set('deleted', true),
        (layers) => {
          const { id: _id, ...fields } = layer(f.layerId, owner);
          layers.set(f.layerId, new Y.Map(Object.entries(fields)));
        },
        (layers) => {
          const id = secret().slice(0, 32);
          layers.set(id, new Y.Map(Object.entries(layer(id, randomUUID())).slice(1)));
        },
        (layers) => {
          layers.get(f.layerId).set('opacity', 0.5);
          layers.get(f.layerId).set('order', 9);
        },
        (layers, doc) => {
          layers.get(f.layerId).set('opacity', 0.5);
          doc.getMap(root).set(key, entry(owner, stack(0.5)));
        },
        (layers, doc) => {
          layers.get(f.layerId).set('opacity', 0.5);
          doc.getMap(roots.metadata).set('epoch', 1);
        },
      ];
      for (const [index, action] of forged.entries()) {
        const response = await send(service, f, layerBody(current, action));
        assert.ok([400, 403, 409, 413].includes(response.status), `forged edit ${index} got ${response.status}`);
      }
      assert.equal((await state(service, f)).revision, current.revision);
    } finally {
      f.doc.destroy();
    }
  });
}
