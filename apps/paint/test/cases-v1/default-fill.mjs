import {
  initialized,
  inviteMember,
  socket,
  cloneDoc,
  stroke,
  commitBody,
  Y,
  assert,
  digest,
  successful,
} from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('the default 960 by 600 full-canvas fill survives authenticated socket delivery', async () => {
    const filled = await initialized(service, { width: 960, height: 600 });
    const observer = await inviteMember(service, filled, 'viewer');
    const sender = await socket(service, filled, filled.ownerToken);
    const receiver = await socket(service, filled, observer.token);
    await sender.wait((message) => message.type === 'state');
    const remote = cloneDoc(await receiver.wait((message) => message.type === 'state'));
    const rgba = new Uint8Array(960 * 600 * 4);
    for (let i = 0; i < rgba.length; i += 4) rgba.set([20, 80, 160, 255], i);
    const update = stroke(filled.doc, filled.layerId, 0, rgba, 960 * 600);
    const body = commitBody(update);
    sender.send(body);
    const received = await receiver.wait((message) => message.type === 'update' && message.id === body.id);
    Y.applyUpdate(remote, new Uint8Array(Buffer.from(received.update, 'base64')));
    const ack = await sender.wait((message) => message.type === 'ack' && message.id === body.id);
    assert.equal(ack.durable, true);
    assert.equal(ack.revision, 2);
    assert.equal(digest(remote.getArray('paint:raster:v1').get(0).patch.runs[0].rgba), digest(rgba));
    assert.equal(
      (await successful(await service.request(filled.path + '/state', { token: observer.token }))).revision,
      2,
    );
    sender.close();
    receiver.close();
    await Promise.all([sender.waitClosed(), receiver.waitClosed()]);
    remote.destroy();
    filled.doc.destroy();
  });
}
