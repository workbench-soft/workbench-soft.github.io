import { commitBody, stroke, assert, b64, successful, cloneDoc } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test(
    'persists before acknowledgements, broadcasts exact updates and deduplicates lost-ACK retry',
    async () => {
      context.committed = commitBody(stroke(context.f.doc, context.f.layerId));
      context.ownerSocket.send(context.committed);
      const ack = await context.ownerSocket.wait(
        (message) => message.type === 'ack' && message.id === context.committed.id,
      );
      const update = await context.editorSocket.wait(
        (message) => message.type === 'update' && message.id === context.committed.id,
      );
      assert.equal(ack.durable, true);
      assert.equal(update.durable, true);
      assert.equal(update.update, context.committed.update);
      assert.equal(ack.revision, 2);
      context.ownerSocket.send(context.committed);
      assert.deepEqual(
        await context.ownerSocket.wait((message) => message.type === 'ack' && message.id === context.committed.id),
        ack,
      );
      context.ownerSocket.send({ ...context.committed, update: b64(new Uint8Array([0, 0])) });
      assert.equal(
        (await context.ownerSocket.wait((message) => message.type === 'reject' && message.id === context.committed.id))
          .reason,
        'id-reused',
      );
      const state = await successful(await service.request(context.f.path + '/state', { token: context.editor.token }));
      assert.equal(state.revision, 2);
      assert.equal(cloneDoc(state).getArray('paint:raster:v1').length, 1);
    },
  );
}
