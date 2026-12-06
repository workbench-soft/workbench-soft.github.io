import { successful, assert } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test(
    'restores persisted update logs and receipts after every client closes and the runtime restarts',
    async () => {
      context.stateBeforeRestart = await successful(
        await service.request(context.f.path + '/state', { token: context.f.ownerToken }),
      );
      context.ownerSocket.close();
      context.editorSocket.close();
      await service.restart();
      const fresh = await successful(await service.request(context.f.path + '/state', { token: context.viewer.token }));
      assert.equal(fresh.update, context.stateBeforeRestart.update);
      assert.equal(fresh.revision, context.stateBeforeRestart.revision);
      const ack = await successful(
        await service.request(context.f.path + '/commits', {
          method: 'POST',
          token: context.f.ownerToken,
          json: context.committed,
        }),
      );
      assert.equal(ack.revision, 2);
      assert.equal(
        (await service.request(context.f.path + '/assets/' + context.f.asset, { token: context.viewer.token })).status,
        200,
      );
    },
  );
}
