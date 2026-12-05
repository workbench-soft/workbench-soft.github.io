import { socket, commitBody, stroke, cloneDoc, assert } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('viewer bypass attempts fail through both socket and direct mutation/asset HTTP routes', async () => {
    const viewSocket = await socket(service, context.f, context.viewer.token);
    const state = await viewSocket.wait((message) => message.type === 'state');
    const body = commitBody(stroke(cloneDoc(state), context.f.layerId, 2));
    viewSocket.send(body);
    assert.equal(
      (await viewSocket.wait((message) => message.type === 'reject' && message.id === body.id)).reason,
      'read-only',
    );
    assert.equal(
      (await service.request(context.f.path + '/commits', { method: 'POST', token: context.viewer.token, json: body }))
        .status,
      403,
    );
    assert.equal(
      (
        await service.request(context.f.path + '/assets/' + context.f.asset, {
          method: 'PUT',
          token: context.viewer.token,
          body: context.f.bytes,
          headers: { 'Content-Type': 'application/vnd.paint.rgba', 'X-Paint-Width': '8', 'X-Paint-Height': '8' },
        })
      ).status,
      403,
    );
    assert.equal(
      (await service.request(context.f.path + '/assets/' + context.f.asset, { token: context.viewer.token })).status,
      200,
    );
    viewSocket.close();
  });
}
