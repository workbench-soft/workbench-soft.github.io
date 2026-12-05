import { stateV2, roots, upload, renderV2, document, patch, commitV2 } from '../v2-helpers.mjs';
import { randomUUID, b64, Y, assert, socket, successful, digest } from '../helpers.mjs';

export async function run(t, context) {
  const { service, f, viewer, owner } = context;
  await t.test('pixel-verified checkpoint resets an explicit epoch and preserves a private recovery copy', async () => {
    const current = await stateV2(service, f),
      layers = [];
    for (const [id, fields] of current.doc.getMap(roots.layers)) {
      const values = fields.toJSON();
      if (values.deleted) continue;
      const operations = current.doc
        .getArray(roots.raster)
        .toArray()
        .filter((op) => op.layerId === id && op.kind === 'result');
      layers.push({
        id,
        ...values,
        object: operations.at(-1)?.object ?? values.object,
        asset: await upload(service, f, await renderV2(service, f, current.doc, id), 8, 8),
      });
    }
    const compacted = document(2, 8, 8, layers);
    context.checkpointBody = {
      v: 1,
      id: randomUUID(),
      expectedEpoch: 1,
      expectedRevision: current.revision,
      reason: 'checkpoint',
      update: b64(Y.encodeStateAsUpdate(compacted)),
    };
    assert.equal(
      (
        await service.request(f.path + '/generations', {
          method: 'POST',
          token: viewer.token,
          json: context.checkpointBody,
        })
      ).status,
      403,
    );
    // Yjs map iteration can put a transparent layer first; target known edited pixels.
    assert.ok(layers.find((item) => item.id === f.layerId)?.asset);
    assert.ok((await renderV2(service, f, current.doc, f.layerId)).some((byte) => byte !== 0));
    const wrong = document(
      2,
      8,
      8,
      layers.map((item) => (item.id === f.layerId ? { ...item, asset: null } : item)),
    );
    assert.equal(
      (
        await service.request(f.path + '/generations', {
          method: 'POST',
          token: f.ownerToken,
          json: { ...context.checkpointBody, id: randomUUID(), update: b64(Y.encodeStateAsUpdate(wrong)) },
        })
      ).status,
      409,
    );
    const observer = await socket(service, f, viewer.token);
    await observer.wait((message) => message.type === 'state');
    context.checkpointAck = await successful(
      await service.request(f.path + '/generations', {
        method: 'POST',
        token: f.ownerToken,
        json: context.checkpointBody,
      }),
    );
    assert.equal(context.checkpointAck.epoch, 2);
    assert.equal((await observer.wait((message) => message.type === 'generation')).epoch, 2);
    const fresh = await stateV2(service, f);
    assert.equal(fresh.doc.getArray(roots.raster).length, 0);
    assert.equal(
      digest(await renderV2(service, f, fresh.doc, f.layerId)),
      digest(await renderV2(service, f, current.doc, f.layerId)),
    );
    const old = patch(current.doc, f.layerId, owner, 6);
    assert.equal((await commitV2(service, f, current.doc, old.update)).response.status, 409);
    const retained = await successful(await service.request(f.path + '/generations/1', { token: viewer.token }));
    assert.equal(retained.epoch, 1);
    assert.equal(retained.revision, current.revision);
    assert.deepEqual(
      await successful(
        await service.request(f.path + '/generations', {
          method: 'POST',
          token: f.ownerToken,
          json: context.checkpointBody,
        }),
      ),
      context.checkpointAck,
    );
    observer.close();
    await observer.waitClosed();
    for (const doc of [current.doc, compacted, wrong, fresh.doc]) doc.destroy();
  });
}
