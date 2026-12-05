import { successful, cloneDoc, commitBody, change, assert, b64 } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('rejects malformed/hidden/structural updates without poisoning the canonical document', async () => {
    const original = await successful(
      await service.request(context.f.path + '/state', { token: context.f.ownerToken }),
    );
    const changes = [
      (doc) => doc.getMap('private-members').set('owner', true),
      (doc) => doc.getMap('paint:metadata:v1').set('header', { version: 1, width: 9, height: 8 }),
      (doc) => doc.getMap('paint:layers:v1').get(context.f.layerId).set('asset', null),
      (doc) => doc.getMap('paint:layers:v1').delete(context.f.layerId),
      (doc) =>
        doc.getArray('paint:raster:v1').push([
          {
            layerId: context.f.layerId,
            patch: { pixelCount: 64, runs: [{ start: 64, rgba: new Uint8Array([0, 0, 0, 255]) }] },
          },
        ]),
      (doc) => doc.getMap('paint:layers:v1').get(context.f.layerId).set('opacity', 4),
    ];
    for (const action of changes) {
      const local = cloneDoc(original);
      const response = await service.request(context.f.path + '/commits', {
        method: 'POST',
        token: context.editor.token,
        json: commitBody(change(local, () => action(local))),
      });
      assert.ok(response.status >= 400 && response.status < 500, await response.text());
      local.destroy();
    }
    const malformed = await service.request(context.f.path + '/commits', {
      method: 'POST',
      token: context.editor.token,
      json: commitBody(b64(new Uint8Array([255, 255]))),
    });
    assert.ok(malformed.status >= 400);
    const after = await successful(await service.request(context.f.path + '/state', { token: context.f.ownerToken }));
    assert.equal(after.update, original.update);
    assert.equal(after.revision, original.revision);
  });
}
