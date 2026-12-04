import { assert, secret } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('denies room-ID-only access, hostile origins, query credentials and corrupted assets', async () => {
    for (const path of ['/state', '/session', '/assets/' + context.f.asset])
      assert.equal((await service.request(context.f.path + path)).status, 403);
    for (const requestOrigin of [null, 'null', 'https://evil.test', 'http://localhost:9999'])
      assert.equal(
        (await service.request(context.f.path + '/state', { token: context.f.ownerToken, requestOrigin })).status,
        403,
      );
    assert.equal(
      (await service.request(context.f.path + '/state?token=' + secret(), { token: context.f.ownerToken })).status,
      400,
    );
    const bad = new Uint8Array(context.f.bytes);
    bad[0] = 0;
    assert.equal(
      (
        await service.request(context.f.path + '/assets/' + context.f.asset, {
          method: 'PUT',
          token: context.f.ownerToken,
          body: bad,
          headers: { 'Content-Type': 'application/vnd.paint.rgba', 'X-Paint-Width': '8', 'X-Paint-Height': '8' },
        })
      ).status,
      400,
    );
    assert.equal(
      (
        await service.request(context.f.path + '/assets/' + context.f.asset, {
          method: 'DELETE',
          token: context.f.ownerToken,
        })
      ).status,
      409,
    );
  });
}
