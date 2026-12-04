import { stateV2, assetId, upload } from '../v2-helpers.mjs';
import { assert, digest } from '../helpers.mjs';

export async function run(t, context) {
  const { service, f, viewer } = context;
  await t.test('opts in explicitly and authenticates typed immutable masks and retained objects', async () => {
    const state = await stateV2(service, f);
    assert.equal(state.documentVersion, 2);
    assert.equal(state.epoch, 1);
    state.doc.destroy();
    assert.equal(
      (await service.request('/rooms', { method: 'POST', json: { ...f.reserve, documentVersion: 1 } })).status,
      409,
    );
    const badMask = new Uint8Array([0, 123, 255, 0]);
    const invalidMask = await service.request(f.path + '/assets/' + assetId(badMask, 2, 2, 'mask'), {
      method: 'PUT',
      token: f.ownerToken,
      body: badMask,
      headers: {
        'Content-Type': 'application/vnd.paint.mask8',
        'X-Paint-Width': '2',
        'X-Paint-Height': '2',
        'X-Paint-Content-SHA256': digest(badMask),
      },
    });
    assert.equal(invalidMask.status, 400);
    assert.equal((await invalidMask.json()).error, 'invalid-mask');
    const hash = await upload(service, f, new Uint8Array([255, 0, 0, 255]), 2, 2, 'mask');
    assert.equal((await service.request(f.path + '/assets/' + hash)).status, 403);
    const mask = await service.request(f.path + '/assets/' + hash, { token: viewer.token });
    assert.equal(mask.headers.get('Content-Type'), 'application/vnd.paint.mask8');
    assert.deepEqual(new Uint8Array(await mask.arrayBuffer()), new Uint8Array([255, 0, 0, 255]));
  });
}
