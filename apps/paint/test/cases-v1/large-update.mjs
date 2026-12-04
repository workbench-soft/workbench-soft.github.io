import { initialized, stroke, assert, commitBody, successful, cloneDoc, digest } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('persists a near-limit raster delta in SQLite and restores it at the same service origin', async () => {
    const large = await initialized(service, { width: 1024, height: 1024 });
    const rgba = new Uint8Array(3_900_000);
    for (let i = 0; i < rgba.length; i += 4) {
      rgba[i] = 45;
      rgba[i + 1] = 91;
      rgba[i + 2] = 173;
      rgba[i + 3] = 255;
    }
    const update = stroke(large.doc, large.layerId, 0, rgba, 1024 * 1024);
    assert.ok(Buffer.from(update, 'base64').length > 3_800_000);
    assert.ok(Buffer.from(update, 'base64').length < 4_194_304);
    const body = commitBody(update);
    const ack = await successful(
      await service.request(large.path + '/commits', { method: 'POST', token: large.ownerToken, json: body }),
    );
    assert.equal(ack.revision, 2);
    const before = (await service.runtime.ready).origin;
    await service.restart();
    assert.equal((await service.runtime.ready).origin, before);
    const restored = cloneDoc(
      await successful(await service.request(large.path + '/state', { token: large.ownerToken })),
    );
    const operations = restored.getArray('paint:raster:v1').toArray();
    assert.equal(operations.length, 1);
    assert.equal(digest(operations[0].patch.runs[0].rgba), digest(rgba));
    assert.deepEqual(
      await successful(
        await service.request(large.path + '/commits', { method: 'POST', token: large.ownerToken, json: body }),
      ),
      ack,
    );
    restored.destroy();
    large.doc.destroy();
  });
}
