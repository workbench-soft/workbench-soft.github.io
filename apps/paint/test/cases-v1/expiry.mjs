import { successful, socket, assert } from '../helpers.mjs';
import { setTimeout as delay } from 'node:timers/promises';

export async function run(t, context) {
  const { service } = context;
  await t.test('expiry is enforced on existing sockets and private reads, not only admission', async () => {
    await successful(
      await service.request(context.f.path + '/members/' + context.viewer.member.id, {
        method: 'PATCH',
        token: context.f.ownerToken,
        json: { role: 'viewer', expiresAt: Date.now() + 1300 },
      }),
    );
    const peer = await socket(service, context.f, context.viewer.token);
    await peer.wait((message) => message.type === 'state');
    await delay(1400);
    assert.equal(
      (await service.request(context.f.path + '/assets/' + context.f.asset, { token: context.viewer.token })).status,
      403,
    );
    if (!peer.closed) peer.send({ v: 1, type: 'presence', presence: null });
    assert.equal(await peer.waitClosed(), 4403);
  });
}
