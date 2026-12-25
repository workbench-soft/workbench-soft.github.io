import { assert, successful, cloneDoc, change, inviteMember, randomUUID } from '../helpers.mjs';
import { roots, envelope, patch } from '../v2-document.mjs';
import { initializeV3, edit, entry, send, stack, state, value } from '../v3-fixture.mjs';

function rasterBody(current, layerId, author, extra = {}) {
  const doc = cloneDoc(current);
  try {
    const result = patch(doc, layerId, author);
    return envelope(doc, result.update, { id: result.operation.id, expectedRevision: current.revision, ...extra });
  } finally {
    doc.destroy();
  }
}

const copyPatch = (doc) => doc.getArray(roots.raster).get(0);

export async function run(t, context) {
  const { service } = context;
  await t.test('v3 admits only one guarded raster append and preserves corrections', async () => {
    const f = await initializeV3(service);
    try {
      const owner = f.data.member.id;
      const key = 'layer:' + f.layerId;
      const correction = entry(owner, stack());
      await successful(await send(service, f, edit(await state(service, f), key, correction)));
      const current = await state(service, f);
      const viewer = await inviteMember(service, f, 'viewer');
      const body = rasterBody(current, f.layerId, owner);
      assert.equal((await send(service, f, body, viewer.token)).status, 403);
      assert.equal((await send(service, f, { ...body, expectedRevision: undefined })).status, 409);
      assert.equal((await send(service, f, { ...body, id: randomUUID() })).status, 409);
      const ack = await successful(await send(service, f, body));
      assert.equal(ack.revision, current.revision + 1);
      assert.deepEqual(await successful(await send(service, f, body)), ack);
      const after = await state(service, f);
      assert.deepEqual(value(after, key), correction);
      const copy = cloneDoc(after);
      try {
        assert.equal(copy.getArray(roots.raster).length, 1);
        const update = change(copy, () => copy.getArray(roots.raster).delete(0, 1));
        assert.equal(
          (await send(service, f, envelope(copy, update, { expectedRevision: after.revision }))).status,
          409,
        );
      } finally {
        copy.destroy();
      }
      const mixed = cloneDoc(after);
      try {
        const operation = { ...copyPatch(mixed), id: randomUUID() };
        const update = change(mixed, () => {
          mixed.getMap(roots.layers).get(f.layerId).set('name', 'Other');
          mixed.getArray(roots.raster).push([operation]);
        });
        assert.equal(
          (await send(service, f, envelope(mixed, update, { expectedRevision: after.revision }))).status,
          409,
        );
      } finally {
        mixed.destroy();
      }
      assert.equal((await state(service, f)).revision, ack.revision);
    } finally {
      f.doc.destroy();
    }
  });

  await t.test('v3 rejects direct patches to locked or hidden layers', async () => {
    for (const options of [{ locked: true }, { visible: false }]) {
      const f = await initializeV3(service, options);
      try {
        const current = await state(service, f);
        const body = rasterBody(current, f.layerId, f.data.member.id);
        assert.equal((await send(service, f, body)).status, 403);
        assert.equal((await state(service, f)).revision, current.revision);
      } finally {
        f.doc.destroy();
      }
    }
  });
}
