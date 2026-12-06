import { reserveV2, upload, document, layer, stateV2, renderV2 } from '../v2-helpers.mjs';
import { secret, assert, successful, randomUUID, b64, Y, digest } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('domain-separated assets allow identical bytes at different dimensions and mask kinds', async () => {
    const small = await reserveV2(service),
      rgba = new Uint8Array(24).fill(255),
      id = secret().slice(0, 32);
    const first = await upload(service, small, rgba, 2, 3),
      second = await upload(service, small, rgba, 3, 2);
    assert.notEqual(first, second);
    const pixel = new Uint8Array(4).fill(255),
      imageId = await upload(service, small, pixel, 1, 1),
      maskId = await upload(service, small, pixel, 2, 2, 'mask');
    assert.notEqual(imageId, maskId);
    const initial = document(1, 2, 3, [layer(id, small.data.member.id, first)]);
    await successful(
      await service.request(small.path + '/initialize', {
        method: 'POST',
        token: small.ownerToken,
        json: { v: 1, id: randomUUID(), epoch: 1, update: b64(Y.encodeStateAsUpdate(initial)) },
      }),
    );
    const resized = document(2, 3, 2, [layer(id, small.data.member.id, second)]);
    await successful(
      await service.request(small.path + '/generations', {
        method: 'POST',
        token: small.ownerToken,
        json: {
          v: 1,
          id: randomUUID(),
          expectedEpoch: 1,
          expectedRevision: 1,
          reason: 'resize',
          update: b64(Y.encodeStateAsUpdate(resized)),
        },
      }),
    );
    const current = await stateV2(service, small);
    assert.equal(current.epoch, 2);
    assert.deepEqual(await renderV2(service, small, current.doc, id), rgba);
    const downloaded = await service.request(small.path + '/assets/' + second, { token: small.ownerToken });
    assert.equal(downloaded.headers.get('X-Paint-Content-SHA256'), digest(rgba));
    initial.destroy();
    resized.destroy();
    current.doc.destroy();
  });
}
