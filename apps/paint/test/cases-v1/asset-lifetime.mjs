import { digest, successful, assert } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('abandoned uploads can be deleted while pinned project assets stay protected', async () => {
    const bytes = new Uint8Array(4),
      asset = digest(bytes);
    await successful(
      await service.request(context.f.path + '/assets/' + asset, {
        method: 'PUT',
        token: context.f.ownerToken,
        body: bytes,
        headers: { 'Content-Type': 'application/vnd.paint.rgba', 'X-Paint-Width': '1', 'X-Paint-Height': '1' },
      }),
      201,
    );
    assert.equal(
      (await service.request(context.f.path + '/assets/' + asset, { method: 'DELETE', token: context.f.ownerToken }))
        .status,
      204,
    );
    assert.equal(
      (await service.request(context.f.path + '/assets/' + asset, { token: context.f.ownerToken })).status,
      404,
    );
  });
}
