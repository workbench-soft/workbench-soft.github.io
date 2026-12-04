import { inviteMember, assert, secret, successful } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('redeems distinct edit/view invitations atomically and keeps management owner-only', async () => {
    context.editor = await inviteMember(service, context.f, 'editor');
    context.viewer = await inviteMember(service, context.f, 'viewer');
    assert.equal(
      (
        await service.request(context.f.path + '/invites', {
          method: 'POST',
          token: context.viewer.token,
          json: { role: 'editor' },
        })
      ).status,
      403,
    );
    assert.equal((await service.request(context.f.path + '/members', { token: context.editor.token })).status, 403);
    assert.equal(
      (
        await service.request(context.f.path + '/join', {
          method: 'POST',
          json: { invite: context.editor.invite.token, token: secret() },
        })
      ).status,
      403,
    );
    const retried = await successful(
      await service.request(context.f.path + '/join', {
        method: 'POST',
        json: { invite: context.editor.invite.token, token: context.editor.token },
      }),
    );
    assert.equal(retried.member.id, context.editor.member.id);
    const invite = await successful(
      await service.request(context.f.path + '/invites', {
        method: 'POST',
        token: context.f.ownerToken,
        json: { role: 'editor' },
      }),
      201,
    );
    const joins = await Promise.all(
      [secret(), secret()].map((token) =>
        service.request(context.f.path + '/join', { method: 'POST', json: { invite: invite.token, token } }),
      ),
    );
    assert.deepEqual(joins.map((response) => response.status).sort(), [201, 403]);
  });
}
