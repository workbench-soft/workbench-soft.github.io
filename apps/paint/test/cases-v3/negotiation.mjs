import { assert, successful, inviteMember, socket, secret } from '../helpers.mjs';
import { initializeV3, reservation, versionHeaders } from '../v3-fixture.mjs';

export async function run(t, context) {
  const { raw, service } = context;
  await t.test('v3 is explicit and refuses legacy requests without consuming invitations', async () => {
    const request = { method: 'POST', json: reservation() };
    assert.equal((await raw.request('/rooms', request)).status, 409);
    const f = await initializeV3(service);
    context.f = f;
    assert.equal(f.data.documentVersion, 3);
    assert.equal(f.data.epoch, 1);
    assert.equal((await raw.request(f.path + '/session', { token: f.ownerToken })).status, 409);
    assert.equal((await service.request(f.path + '/state', { token: secret() })).status, 403);
    const invite = await successful(
      await service.request(f.path + '/invites', {
        method: 'POST',
        token: f.ownerToken,
        json: { role: 'editor' },
      }),
      201,
    );
    const join = { method: 'POST', json: { invite: invite.token, token: secret() } };
    assert.equal((await raw.request(f.path + '/join', join)).status, 409);
    const member = await successful(await service.request(f.path + '/join', join), 201);
    context.editor = { member: member.member, token: join.json.token };
    context.viewer = await inviteMember(service, f, 'viewer');
    const ticket = await successful(
      await service.request(f.path + '/tickets', { method: 'POST', token: f.ownerToken }),
    );
    assert.equal(
      (
        await raw.request(f.path + '/socket', {
          headers: {
            ...versionHeaders,
            Upgrade: 'websocket',
            'Sec-WebSocket-Protocol': 'paint.v1, ticket.' + ticket.ticket,
          },
        })
      ).status,
      403,
    );
    const peer = await socket(service, f, context.editor.token, 'paint.v3');
    context.peer = peer;
    const state = await peer.wait((message) => message.type === 'state');
    assert.equal(state.documentVersion, 3);
    assert.equal(state.epoch, 1);
    assert.equal((await service.request(f.path + '/generations', { token: f.ownerToken })).status, 409);
  });
}
