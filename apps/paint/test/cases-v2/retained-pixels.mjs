import { reserveV2, upload, layer, document } from '../v2-helpers.mjs';
import { secret, assert, randomUUID, b64, Y, successful } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('the current-document pixel budget includes unique retained originals', async () => {
    const large = await reserveV2(service),
      rgba = new Uint8Array(8_000_000 * 4).fill(255);
    const asset = await upload(service, large, rgba, 4000, 2000),
      author = large.data.member.id;
    const layers = Array.from({ length: 4 }, (_, i) => layer(secret().slice(0, 32), author, asset, { order: i }));
    const source = {
      asset,
      width: 4000,
      height: 2000,
      bounds: { x: 0, y: 0, w: 4000, h: 2000 },
      matrix: [1, 0, 0, 1, 0, 0],
    };
    const excess = document(
      1,
      4000,
      2000,
      layers.map((item, i) => (i ? item : { ...item, object: { originalRaster: source } })),
    );
    assert.equal(
      (
        await service.request(large.path + '/initialize', {
          method: 'POST',
          token: large.ownerToken,
          json: { v: 1, id: randomUUID(), epoch: 1, update: b64(Y.encodeStateAsUpdate(excess)) },
        })
      ).status,
      413,
    );
    assert.equal(
      (await successful(await service.request(large.path + '/session', { token: large.ownerToken }))).initialized,
      false,
    );
    const valid = document(1, 4000, 2000, layers);
    await successful(
      await service.request(large.path + '/initialize', {
        method: 'POST',
        token: large.ownerToken,
        json: { v: 1, id: randomUUID(), epoch: 1, update: b64(Y.encodeStateAsUpdate(valid)) },
      }),
    );
    excess.destroy();
    valid.destroy();
  });
}
