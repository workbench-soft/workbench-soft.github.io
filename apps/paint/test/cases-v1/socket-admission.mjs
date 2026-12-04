import { socket, assert, secret } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('authenticates sockets with a consumed origin-bound ticket before releasing state', async () => {
    context.ownerSocket = await socket(service, context.f, context.f.ownerToken);
    context.editorSocket = await socket(service, context.f, context.editor.token);
    const ownerState = await context.ownerSocket.wait((message) => message.type === 'state');
    const editorState = await context.editorSocket.wait((message) => message.type === 'state');
    assert.equal(ownerState.member.role, 'owner');
    assert.equal(editorState.member.role, 'editor');
    assert.equal(ownerState.documentVersion, 1);
    assert.equal(
      (
        await service.request(context.f.path + '/socket', {
          headers: {
            Upgrade: 'websocket',
            'Sec-WebSocket-Protocol': 'paint.v1, ticket.' + context.ownerSocket.ticket.ticket,
          },
        })
      ).status,
      403,
    );
    assert.equal(
      (
        await service.request(context.f.path + '/socket', {
          headers: { Upgrade: 'websocket', 'Sec-WebSocket-Protocol': 'paint.v1, ticket.' + secret() },
        })
      ).status,
      403,
    );
  });
}
