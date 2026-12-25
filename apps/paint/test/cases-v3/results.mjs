import { assert, digest, successful, inviteMember, randomUUID } from '../helpers.mjs';
import { roots } from '../v2-document.mjs';
import { initializeV3, send, state } from '../v3-fixture.mjs';
import { upload } from '../v2-room-fixture.mjs';
import { layerBody } from './layers.mjs';

const text = { value: 'Hi', font: 'serif', size: 4, color: '#112233', x: 0, y: 0, sx: 1, sy: 1 };

export async function run(t, { service }) {
  await t.test('v3 accepts one result as one commit and refuses each forged one', async () => {
    const f = await initializeV3(service);
    try {
      const owner = f.data.member.id;
      const viewer = await inviteMember(service, f, 'viewer');
      const asset = await upload(service, f, Buffer.alloc(4, 90), 1, 1);
      let current = await state(service, f);
      const id = randomUUID();
      const operation = (extra) => ({
        id,
        author: owner,
        epoch: 1,
        layerId: f.layerId,
        kind: 'result',
        asset,
        rect: { x: 0, y: 0, w: 1, h: 1 },
        mask: null,
        object: { text },
        basedOnRevision: current.revision,
        ...extra,
      });
      const body = (action) => layerBody(current, action, { id });
      const push = (doc, ...operations) => doc.getArray(roots.raster).push(operations);
      const forged = {
        'another author': (_, doc) => push(doc, operation({ author: randomUUID() })),
        'another request ID': (_, doc) => push(doc, operation({ id: randomUUID() })),
        'an old revision': (_, doc) => push(doc, operation({ basedOnRevision: current.revision + 1 })),
        'an unknown asset': (_, doc) => push(doc, operation({ asset: digest('missing') })),
        'two results': (_, doc) => push(doc, operation(), operation({ id: randomUUID() })),
        'a rename in the same edit': (layers, doc) => {
          push(doc, operation());
          layers.get(f.layerId).set('name', 'Other');
        },
        'a deleted target': (layers, doc) => {
          push(doc, operation());
          layers.get(f.layerId).set('deleted', true);
        },
      };
      for (const [name, action] of Object.entries(forged)) {
        const response = await send(service, f, body(action));
        assert.ok([400, 403, 409, 413].includes(response.status), `${name} got ${response.status}`);
      }
      assert.equal((await state(service, f)).revision, current.revision);
      const valid = body((_, doc) => push(doc, operation()));
      assert.equal((await send(service, f, valid, viewer.token)).status, 403);
      const ack = await successful(await send(service, f, valid));
      assert.deepEqual(await successful(await send(service, f, valid)), ack);
      current = await state(service, f);
      assert.equal(current.revision, ack.revision);

      await successful(
        await send(
          service,
          f,
          layerBody(current, (layers) => layers.get(f.layerId).set('locked', true)),
        ),
      );
      current = await state(service, f);
      const next = randomUUID();
      const locked = layerBody(current, (_, doc) => push(doc, operation({ id: next })), { id: next });
      assert.equal((await send(service, f, locked)).status, 403, 'A locked layer keeps its pixels');
    } finally {
      f.doc.destroy();
    }
  });
}
