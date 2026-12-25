import { Y, assert, successful, cloneDoc, inviteMember, randomUUID, secret } from '../helpers.mjs';
import { roots, layer } from '../v2-document.mjs';
import { initializeV3, entry, root, send, stack, state } from '../v3-fixture.mjs';
import { layerBody } from './layers.mjs';

const add = (layers, author, fields = {}) => {
  const id = secret().slice(0, 32);
  const { id: _id, ...value } = { ...layer(id, author), order: 1024, ...fields };
  layers.set(id, new Y.Map(Object.entries(value)));
  return id;
};
const live = (current) => {
  const doc = cloneDoc(current);
  try {
    const layers = Object.entries(doc.getMap(roots.layers).toJSON());
    return layers.filter(([, value]) => !value.deleted).map(([id]) => id);
  } finally {
    doc.destroy();
  }
};

export async function run(t, { service }) {
  await t.test('v3 adds, merges, deletes and restores layers as single commits', async () => {
    const f = await initializeV3(service);
    try {
      const owner = f.data.member.id;
      const viewer = await inviteMember(service, f, 'viewer');
      let current = await state(service, f);
      const commit = async (action, extra) => {
        const body = layerBody(current, action, extra);
        assert.equal((await send(service, f, body, viewer.token)).status, 403);
        const ack = await successful(await send(service, f, body));
        assert.deepEqual(await successful(await send(service, f, body)), ack);
        current = await state(service, f);
      };
      let added, merged;
      const id = randomUUID();
      await commit(
        (layers, doc) => {
          added = add(layers, owner);
          doc.getMap(root).set('layer:' + added, entry(owner, stack(), id));
        },
        { id },
      );
      assert.deepEqual(live(current).sort(), [f.layerId, added].sort());
      await commit((layers) => {
        merged = add(layers, owner, { order: 2048 });
        for (const key of [f.layerId, added]) layers.get(key).set('deleted', true);
      });
      assert.deepEqual(live(current), [merged]);
      await commit((layers) => {
        layers.get(merged).set('deleted', true);
        for (const key of [f.layerId, added]) layers.get(key).set('deleted', false);
      });
      assert.deepEqual(live(current).sort(), [f.layerId, added].sort());
    } finally {
      f.doc.destroy();
    }
  });

  await t.test('v3 refuses a forged, locked or oversized layer lifecycle', async () => {
    const f = await initializeV3(service);
    try {
      const owner = f.data.member.id;
      const entryFor = (doc, id, value) => doc.getMap(root).set('layer:' + id, value);
      let current = await state(service, f);
      let locked;
      const base = layerBody(current, (layers) => {
        locked = add(layers, owner, { locked: true });
      });
      await successful(await send(service, f, base));
      current = await state(service, f);
      const forged = {
        'a locked layer': (layers) => layers.get(locked).set('deleted', true),
        'two new layers': (layers) => [add(layers, owner), add(layers, owner)],
        'a new layer of a peer': (layers) => add(layers, randomUUID()),
        'a new layer with a rename': (layers) => {
          add(layers, owner);
          layers.get(f.layerId).set('name', 'Other');
        },
        'a correction with another ID': (layers, doc) => entryFor(doc, add(layers, owner), entry(owner, stack())),
        'a correction of an old layer': (layers, doc) => {
          add(layers, owner);
          entryFor(doc, f.layerId, entry(owner, stack()));
        },
      };
      for (const [name, action] of Object.entries(forged)) {
        const response = await send(service, f, layerBody(current, action));
        assert.ok([403, 409].includes(response.status), `${name} got ${response.status}`);
      }
      assert.equal((await state(service, f)).revision, current.revision);
    } finally {
      f.doc.destroy();
    }
  });
}
