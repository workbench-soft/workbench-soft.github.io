import { reserved, Y, secret, assert, randomUUID, b64, successful } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('initialization rejects missing immutable assets and never publishes a partial room', async () => {
    const empty = await reserved(service);
    const local = new Y.Doc();
    local.getMap('paint:metadata:v1').set('header', { version: 1, width: 8, height: 8 });
    local.getMap('paint:layers:v1').set(
      context.f.layerId,
      new Y.Map(
        Object.entries({
          name: 'Missing',
          visible: true,
          locked: false,
          opacity: 1,
          blend: 'source-over',
          asset: secret(),
          order: 0,
        }),
      ),
    );
    assert.equal(
      (
        await service.request(empty.path + '/initialize', {
          method: 'POST',
          token: empty.ownerToken,
          json: { v: 1, id: randomUUID(), update: b64(Y.encodeStateAsUpdate(local)) },
        })
      ).status,
      400,
    );
    assert.equal(
      (await successful(await service.request(empty.path + '/session', { token: empty.ownerToken }))).initialized,
      false,
    );
    assert.equal((await service.request(empty.path + '/state', { token: empty.ownerToken })).status, 409);
    local.destroy();
  });
}
