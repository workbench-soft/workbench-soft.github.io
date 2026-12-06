import { socket, assert, successful, secret } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('revocation closes active sessions and immediately denies assets and queued edits', async () => {
    const peer = await socket(service, context.f, context.editor.token);
    await peer.wait((message) => message.type === 'state');
    assert.equal(
      (
        await service.request(context.f.path + '/members/' + context.editor.member.id, {
          method: 'DELETE',
          token: context.f.ownerToken,
        })
      ).status,
      204,
    );
    assert.equal((await peer.wait((message) => message.type === 'access-denied')).reason, 'access-changed');
    assert.equal(await peer.waitClosed(), 4403);
    assert.equal(
      (await service.request(context.f.path + '/assets/' + context.f.asset, { token: context.editor.token })).status,
      403,
    );
    assert.equal(
      (
        await service.request(context.f.path + '/commits', {
          method: 'POST',
          token: context.editor.token,
          json: context.committed,
        })
      ).status,
      403,
    );
    const invite = await successful(
      await service.request(context.f.path + '/invites', {
        method: 'POST',
        token: context.f.ownerToken,
        json: { role: 'editor' },
      }),
      201,
    );
    assert.equal(
      (
        await service.request(context.f.path + '/invites/' + invite.id, {
          method: 'DELETE',
          token: context.f.ownerToken,
        })
      ).status,
      204,
    );
    assert.equal(
      (
        await service.request(context.f.path + '/join', {
          method: 'POST',
          json: { invite: invite.token, token: secret() },
        })
      ).status,
      403,
    );
  });
}
