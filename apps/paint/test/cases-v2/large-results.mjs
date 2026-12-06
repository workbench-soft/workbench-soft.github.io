import { reserveV2, upload, document, layer, result, commitV2, stateV2, renderV2 } from '../v2-helpers.mjs';
import { secret, successful, randomUUID, b64, Y, assert, digest } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('large immutable outputs exceed message size without embedding pixels in Yjs', async () => {
    const large = await reserveV2(service),
      id = secret().slice(0, 32),
      bytes = new Uint8Array(3_000_000 * 4).fill(120);
    const asset = await upload(service, large, bytes, 2000, 1500),
      doc = document(1, 2000, 1500, [layer(id, large.data.member.id)]);
    await successful(
      await service.request(large.path + '/initialize', {
        method: 'POST',
        token: large.ownerToken,
        json: { v: 1, id: randomUUID(), epoch: 1, update: b64(Y.encodeStateAsUpdate(doc)) },
      }),
    );
    const edit = result(doc, id, large.data.member.id, 1, asset, { x: 0, y: 0, w: 2000, h: 1500 });
    assert.ok(Buffer.from(edit.update, 'base64').length < 1024);
    await successful((await commitV2(service, large, doc, edit.update, { expectedRevision: 1 })).response);
    const compact = document(2, 2000, 1500, [layer(id, large.data.member.id, asset)]);
    await successful(
      await service.request(large.path + '/generations', {
        method: 'POST',
        token: large.ownerToken,
        json: {
          v: 1,
          id: randomUUID(),
          expectedEpoch: 1,
          expectedRevision: 2,
          reason: 'checkpoint',
          update: b64(Y.encodeStateAsUpdate(compact)),
        },
      }),
    );
    const fresh = await stateV2(service, large);
    assert.equal(fresh.epoch, 2);
    assert.equal(digest(await renderV2(service, large, fresh.doc, id)), digest(bytes));
    doc.destroy();
    compact.destroy();
    fresh.doc.destroy();
  });
}
