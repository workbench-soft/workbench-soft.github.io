import { successful, randomUUID, assert } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test(
    'checkpoint folding retains Yjs identities, history and retry receipts across another runtime restart',
    async () => {
      const state = await successful(await service.request(context.f.path + '/state', { token: context.f.ownerToken }));
      const checkpoint = { v: 1, id: randomUUID(), expectedRevision: state.revision };
      const ack = await successful(
        await service.request(context.f.path + '/checkpoint', {
          method: 'POST',
          token: context.f.ownerToken,
          json: checkpoint,
        }),
      );
      assert.equal(ack.durable, true);
      await service.restart();
      const fresh = await successful(await service.request(context.f.path + '/state', { token: context.f.ownerToken }));
      assert.equal(fresh.update, state.update);
      assert.equal(fresh.revision, ack.revision);
      assert.deepEqual(
        await successful(
          await service.request(context.f.path + '/checkpoint', {
            method: 'POST',
            token: context.f.ownerToken,
            json: checkpoint,
          }),
        ),
        ack,
      );
    },
  );
}
