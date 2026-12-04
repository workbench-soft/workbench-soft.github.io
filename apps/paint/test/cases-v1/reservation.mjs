import { initialized, assert, successful, secret, origin } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('atomically reserves and initializes a private room with verified immutable pixels', async () => {
    context.f = await initialized(service);
    assert.equal(context.f.ack.durable, true);
    assert.equal(context.f.ack.revision, 1);
    const retry = await successful(
      await service.request('/rooms', {
        method: 'POST',
        json: { v: 1, room: context.f.room, token: context.f.ownerToken, name: 'Private Paint' },
      }),
    );
    assert.equal(retry.member.id, context.f.data.member.id);
    assert.equal(
      (
        await service.request('/rooms', {
          method: 'POST',
          json: { v: 1, room: context.f.room, token: secret(), name: 'Hijack' },
        })
      ).status,
      409,
    );
    assert.deepEqual(
      await successful(
        await service.request(context.f.path + '/initialize', {
          method: 'POST',
          token: context.f.ownerToken,
          json: context.f.initialize,
        }),
      ),
      context.f.ack,
    );
    const response = await service.request(context.f.path + '/assets/' + context.f.asset, {
      token: context.f.ownerToken,
    });
    assert.equal(response.status, 200);
    assert.deepEqual(new Uint8Array(await response.arrayBuffer()), context.f.bytes);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
  });
}
