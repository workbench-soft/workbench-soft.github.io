import { inviteMember, assert, digest, successful } from '../helpers.mjs';
import { stateV2, roots, renderV2, upload } from '../v2-helpers.mjs';
import { setTimeout as delay } from 'node:timers/promises';

export async function run(t, context) {
  const { service, f } = context;
  await t.test(
    'fresh clients recover generations, assets and retry receipts after all sockets and runtime close',
    async () => {
      await service.stop();
      await service.restart();
      const fresh = await inviteMember(service, f, 'viewer'),
        restored = await stateV2(service, f, fresh.token);
      assert.equal(restored.epoch, 3);
      assert.deepEqual(restored.doc.getMap(roots.metadata).get('header'), { version: 1, width: 10, height: 9 });
      assert.equal(
        digest(await renderV2(service, f, restored.doc, f.layerId, fresh.token)),
        digest(new Uint8Array(10 * 9 * 4).fill(12)),
      );
      assert.deepEqual(
        await successful(
          await service.request(f.path + '/generations', {
            method: 'POST',
            token: f.ownerToken,
            json: context.resizeBody,
          }),
        ),
        context.resizeAck,
      );
      assert.equal((await service.request(f.path + '/generations/2', { token: fresh.token })).status, 200);
      assert.equal(
        (
          await service.request(f.path + '/generations/2', {
            method: 'DELETE',
            token: fresh.token,
            json: { expectedRevision: restored.revision },
          })
        ).status,
        403,
      );
      assert.equal(
        (
          await service.request(f.path + '/generations/2', {
            method: 'DELETE',
            token: f.ownerToken,
            json: { expectedRevision: restored.revision },
          })
        ).status,
        204,
      );
      assert.equal((await service.request(f.path + '/generations/2', { token: f.ownerToken })).status, 404);
      // Reusing a retired hash must stage it afresh, not let a queued alarm remove a successful upload.
      await upload(service, f, new Uint8Array(8 * 8 * 4).fill(255), 8, 8);
      await delay(1100); // real maintenance alarm retires old immutable assets after the explicit owner action
      assert.equal((await service.request(f.path + '/assets/' + f.originalAsset, { token: f.ownerToken })).status, 404);
      assert.equal((await service.request(f.path + '/assets/' + f.asset, { token: f.ownerToken })).status, 200);
      restored.doc.destroy();
    },
  );
}
