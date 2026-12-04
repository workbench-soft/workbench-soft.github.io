import { initialized, assert, digest, secret } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('streams the full supported 8-million-pixel asset without raising the canvas limit', async () => {
    const large = await initialized(service, { width: 4000, height: 2000 });
    const response = await service.request(large.path + '/assets/' + large.asset, { token: large.ownerToken });
    assert.equal(response.status, 200);
    assert.equal(digest(new Uint8Array(await response.arrayBuffer())), large.asset);
    assert.equal(
      (
        await service.request(large.path + '/assets/' + secret(), {
          method: 'PUT',
          token: large.ownerToken,
          body: new Uint8Array(4),
          headers: {
            'Content-Type': 'application/vnd.paint.rgba',
            'X-Paint-Width': '8000001',
            'X-Paint-Height': '1',
          },
        })
      ).status,
      413,
    );
    large.doc.destroy();
  });
}
