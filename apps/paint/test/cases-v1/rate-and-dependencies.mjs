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
    // A sequential loop can run below the eight-edits-per-second refill rate.
    // Submit a bounded concurrent burst and distinguish the shared member limit
    // from the independent ingress limit. Every response must be accounted for.
    const responses = await Promise.all(
      Array.from({ length: 80 }, async () => {
        const response = await service.request(context.f.path + '/commits', {
          method: 'POST',
          token: context.f.ownerToken,
          json: commitBody(b64(new Uint8Array([0, 0]))),
        });
        const body = await response.json();
        if (response.status === 429) assert.equal(body.error, 'edit-rate-limit');
        else assert.equal(response.status, 200, JSON.stringify(body));
        return response.status;
      }),
    );
    assert.ok(responses.includes(200));
    assert.ok(responses.includes(429));
    // The socket was opened before the HTTP burst. Its own 16-edit bucket is
    // untouched, so this eight-edit burst must encounter the shared member limit.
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
