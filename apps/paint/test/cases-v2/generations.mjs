import { stateV2, upload, document, layer } from '../v2-helpers.mjs';
import { randomUUID, b64, Y, assert, successful } from '../helpers.mjs';

export async function run(t, context) {
  const { service, f, owner } = context;
  await t.test('resize/restore use exact revision and epoch, retaining only the previous generation', async () => {
    const current = await stateV2(service, f),
      pixels = new Uint8Array(10 * 9 * 4).fill(12),
      asset = await upload(service, f, pixels, 10, 9);
    const resized = document(3, 10, 9, [layer(f.layerId, owner, asset)]);
    context.resizeBody = {
      v: 1,
      id: randomUUID(),
      expectedEpoch: 2,
      expectedRevision: current.revision,
      reason: 'resize',
      update: b64(Y.encodeStateAsUpdate(resized)),
    };
    assert.equal(
      (
        await service.request(f.path + '/generations', {
          method: 'POST',
          token: f.ownerToken,
          json: { ...context.resizeBody, expectedRevision: current.revision - 1 },
        })
      ).status,
      409,
    );
    context.resizeAck = await successful(
      await service.request(f.path + '/generations', { method: 'POST', token: f.ownerToken, json: context.resizeBody }),
    );
    const list = await successful(await service.request(f.path + '/generations', { token: f.ownerToken }));
    assert.equal(list.retained[0].epoch, 2);
    assert.equal(list.retained[0].width, 8);
    assert.equal(list.retained[0].reason, 'resize');
    assert.equal((await service.request(f.path + '/generations/1', { token: f.ownerToken })).status, 404);
    current.doc.destroy();
    resized.destroy();
  });
}
