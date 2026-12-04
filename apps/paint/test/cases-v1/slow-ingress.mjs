import { setTimeout as delay } from 'node:timers/promises';
import { assert, secret } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('an unfinished unauthenticated join cannot block current members', async () => {
    let source;
    const body = new ReadableStream({
      start(controller) {
        source = controller;
      },
    });
    source.enqueue(new TextEncoder().encode('{"invite":'));
    const pending = service.request(context.f.path + '/join', {
      method: 'POST',
      body,
      headers: { 'Content-Type': 'application/json' },
    });
    try {
      await delay(25);
      const response = await Promise.race([
        service.request(context.f.path + '/state', { token: context.f.ownerToken }),
        delay(1000).then(() => {
          throw new Error('Slow unauthenticated request blocked the room');
        }),
      ]);
      assert.equal(response.status, 200);
    } finally {
      source.enqueue(new TextEncoder().encode(JSON.stringify(secret()) + ',"token":' + JSON.stringify(secret()) + '}'));
      source.close();
    }
    assert.equal((await pending).status, 403);
  });
}
