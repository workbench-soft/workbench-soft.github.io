import { successful, cloneDoc, stroke, commitBody, assert, socket, b64, inviteMember } from '../helpers.mjs';
import { limits } from '../../src/protocol-limits.ts';

export async function run(t, context) {
  const { service } = context;
  await t.test('rejects unresolved Yjs dependencies and enforces shared HTTP/socket rate budgets', async (t) => {
    const original = await successful(
      await service.request(context.f.path + '/state', { token: context.f.ownerToken }),
    );
    const disconnected = cloneDoc(original);
    t.after(() => disconnected.destroy());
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
    // Exceed the update limit while fitting the JSON envelope, so rejection
    // follows a complete upload instead of aborting the transport mid-body.
    const oversized = commitBody('A'.repeat(Math.ceil(limits.updateBytes / 3) * 4 + 4));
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
    const member = await inviteMember(service, context.f);
    const peer = await socket(service, context.f, member.token);
    t.after(() => peer.close());
    await peer.wait((message) => message.type === 'state');
    // The member bucket holds 24 edits and refills at 8/s. Sequential requests
    // can refill it; dispatch one finite burst before observing its responses.
    const firstLimit = Promise.withResolvers();
    const requests = Array.from({ length: 80 }, async () => {
      const response = await service.request(context.f.path + '/commits', {
        method: 'POST',
        token: member.token,
        json: commitBody(b64(new Uint8Array([0, 0]))),
      });
      if (response.status === 429) firstLimit.resolve();
      return { status: response.status, data: await response.json() };
    });
    const responses = Promise.all(requests);
    t.after(async () => {
      await Promise.allSettled(requests);
      await responses;
    });
    await Promise.race([firstLimit.promise, responses]);
    // Send on the first observed HTTP limit, without waiting for every response.
    // Eight frames cannot exhaust this fresh socket's separate 16-edit capacity.
    const burst = Array.from({ length: 8 }, () => commitBody(b64(new Uint8Array([0, 0]))));
    for (const body of burst) peer.send(body);
    const replies = await Promise.all(
      burst.map((body) => peer.wait((message) => ['ack', 'reject'].includes(message.type) && message.id === body.id)),
    );
    const results = await responses;
    assert.ok(results.some((response) => response.status === 429));
    for (const response of results) {
      assert.ok([200, 429].includes(response.status), JSON.stringify(response.data));
      if (response.status === 429) assert.equal(response.data.error, 'edit-rate-limit');
    }
    assert.ok(replies.some((message) => message.type === 'reject' && message.reason === 'edit-rate-limit'));
  });
}
