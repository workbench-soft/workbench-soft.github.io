import { stateV2, roots, document } from '../v2-helpers.mjs';
import { randomUUID, b64, Y, successful, assert } from '../helpers.mjs';
import { setTimeout as delay } from 'node:timers/promises';

export async function run(t, context) {
  const { service, f } = context;
  await t.test(
    'repeated generation checkpoints bound retry history and never replay an expired old epoch',
    async () => {
      let current = await stateV2(service, f),
        last,
        ack;
      for (let i = 0; i < 33; i++) {
        const values = [...current.doc.getMap(roots.layers)].map(([id, fields]) => ({ id, ...fields.toJSON() }));
        const header = current.doc.getMap(roots.metadata).get('header');
        const next = document(current.epoch + 1, header.width, header.height, values);
        last = {
          v: 1,
          id: randomUUID(),
          expectedEpoch: current.epoch,
          expectedRevision: current.revision,
          reason: 'checkpoint',
          update: b64(Y.encodeStateAsUpdate(next)),
        };
        ack = await successful(
          await service.request(f.path + '/generations', { method: 'POST', token: f.ownerToken, json: last }),
        );
        current.doc.destroy();
        current = { ...current, doc: next, epoch: ack.epoch, revision: ack.revision };
        await delay(130);
      }
      assert.equal(
        (
          await service.request(f.path + '/generations', {
            method: 'POST',
            token: f.ownerToken,
            json: context.checkpointBody,
          })
        ).status,
        409,
      );
      assert.deepEqual(
        await successful(
          await service.request(f.path + '/generations', { method: 'POST', token: f.ownerToken, json: last }),
        ),
        ack,
      );
      const list = await successful(await service.request(f.path + '/generations', { token: f.ownerToken }));
      assert.equal(list.retained.length, 1);
      assert.equal(list.retained[0].epoch, current.epoch - 1);
      await service.restart();
      const fresh = await stateV2(service, f);
      assert.equal(fresh.epoch, current.epoch);
      assert.equal(fresh.doc.getArray(roots.raster).length, 0);
      assert.ok(Buffer.from(fresh.update, 'base64').length < 4096);
      fresh.doc.destroy();
      current.doc.destroy();
    },
  );
}
