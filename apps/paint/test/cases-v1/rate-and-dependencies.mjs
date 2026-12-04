import { successful, cloneDoc, stroke, commitBody, assert, randomUUID, socket, b64 } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('rejects unresolved Yjs dependencies and enforces shared HTTP/socket rate budgets', async () => {
    const original = await successful(
      await service.request(context.f.path + '/state', { token: context.f.ownerToken }),
    );
    const disconnected = cloneDoc(original);
    stroke(disconnected, context.f.layerId, 5);
    const missingPredecessor = commitBody(stroke(disconnected, context.f.layerId, 6));
    assert.equal(
      (
        await service.request(context.f.path + '/commits', {
          method: 'POST',
          token: context.f.ownerToken,
          json: missingPredecessor,
        })
      ).status,
      400,
    );
    assert.equal(
      (await successful(await service.request(context.f.path + '/state', { token: context.f.ownerToken }))).update,
      original.update,
    );
    const oversized = { v: 1, type: 'commit', id: randomUUID(), update: 'A'.repeat(5_600_000) };
    assert.equal(
      (
        await service.request(context.f.path + '/commits', {
          method: 'POST',
          token: context.f.ownerToken,
          json: oversized,
        })
      ).status,
      413,
    );
    const peer = await socket(service, context.f, context.f.ownerToken);
    await peer.wait((message) => message.type === 'state');
    const statuses = [];
    for (let i = 0; i < 40; i++)
      statuses.push(
        (
          await service.request(context.f.path + '/commits', {
            method: 'POST',
            token: context.f.ownerToken,
            json: commitBody(b64(new Uint8Array([0, 0]))),
          })
        ).status,
      );
    assert.ok(statuses.includes(429));
    // A handshake can legitimately refill this token bucket. Open first and send a
    // bounded burst below the separate socket capacity to exercise the shared limit.
    const burst = Array.from({ length: 8 }, () => commitBody(b64(new Uint8Array([0, 0]))));
    for (const body of burst) peer.send(body);
    const replies = await Promise.all(
      burst.map((body) => peer.wait((message) => ['ack', 'reject'].includes(message.type) && message.id === body.id)),
    );
    assert.ok(replies.some((message) => message.type === 'reject' && message.reason === 'edit-rate-limit'));
    peer.close();
    disconnected.destroy();
  });
}
