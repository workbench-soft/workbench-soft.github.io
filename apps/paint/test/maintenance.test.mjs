import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { assert, initialized, secret, startService } from './helpers.mjs';

test('deleted rooms collect recent orphan uploads while leaving other rooms intact', async () => {
  const service = await startService();
  try {
    const room = await initialized(service);
    const bucket = await service.runtime.getR2Bucket('PAINT_ASSETS');
    const orphan = room.room + '/assets/' + secret();
    const otherRoom = 'f'.repeat(32) + '/assets/' + secret();
    await bucket.put(orphan, new Uint8Array([1, 2, 3, 4]));
    await bucket.put(otherRoom, new Uint8Array([5, 6, 7, 8]));
    const response = await service.request(room.path, {
      method: 'DELETE',
      token: room.ownerToken,
      json: { expectedRevision: room.ack.revision },
    });
    assert.equal(response.status, 204);
    assert.equal((await service.request(room.path + '/assets/' + room.asset, { token: room.ownerToken })).status, 403);
    const deadline = Date.now() + 5000;
    while (await bucket.head(orphan)) {
      assert.ok(Date.now() < deadline, 'The deleted room retained a recent unindexed upload');
      await delay(50);
    }
    assert.equal(await bucket.head(room.room + '/assets/' + room.asset), null);
    assert.ok(await bucket.head(otherRoom));
    room.doc.destroy();
  } finally {
    await service.close();
  }
});
