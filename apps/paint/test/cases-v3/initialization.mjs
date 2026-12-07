import { Y, assert, successful, secret, randomUUID, b64, cloneDoc } from '../helpers.mjs';
import { document, layer, reserveV2, upload } from '../v2-helpers.mjs';
import { reservation, root, stack, entry, state } from '../v3-fixture.mjs';

export async function run(t, { raw, service }) {
  await t.test('v3 header cannot reserve or redeem a legacy room', async () => {
    const legacy = await reserveV2(raw);
    const invite = await successful(
      await raw.request(legacy.path + '/invites', {
        method: 'POST',
        token: legacy.ownerToken,
        json: { role: 'viewer' },
      }),
      201,
    );
    const join = { method: 'POST', json: { invite: invite.token, token: secret() } };
    assert.equal((await service.request(legacy.path + '/join', join)).status, 409);
    assert.equal(
      (await service.request('/rooms', { method: 'POST', json: { ...reservation(), documentVersion: 2 } })).status,
      409,
    );
    assert.equal((await successful(await raw.request(legacy.path + '/join', join), 201)).member.role, 'viewer');
  });

  await t.test('initialization admits owner-bound layer and composition stacks and exact retry', async () => {
    const reserve = reservation();
    const data = await successful(await service.request('/rooms', { method: 'POST', json: reserve }), 201);
    const layerId = secret().slice(0, 32),
      owner = data.member.id;
    const f = { data, ownerToken: reserve.token, path: '/rooms/' + reserve.room };
    const pixels = new Uint8Array(8 * 8 * 4).fill(128);
    const base = await upload(service, f, pixels, 8, 8);
    const mask = await upload(service, f, Uint8Array.of(0, 0, 0, 32, 0, 0, 0, 255, 0, 0, 0, 128, 0, 0, 0, 0), 2, 2);
    const doc = document(1, 8, 8, [layer(layerId, owner, base)]);
    try {
      const corrections = doc.getMap(root);
      corrections.set('schema', 1);
      const adjustment = entry(owner, stack(1, mask));
      const composition = entry(owner, stack(0.5));
      corrections.set('layer:' + layerId, adjustment);
      corrections.set('composition', composition);
      const request = {
        method: 'POST',
        token: reserve.token,
        json: { v: 1, id: randomUUID(), epoch: 1, update: b64(Y.encodeStateAsUpdate(doc)) },
      };
      const ack = await successful(await service.request(f.path + '/initialize', request));
      assert.equal(ack.revision, 1);
      assert.deepEqual(await successful(await service.request(f.path + '/initialize', request)), ack);
      const confirmed = cloneDoc(await state(service, f));
      try {
        assert.deepEqual(confirmed.getMap(root).get('layer:' + layerId), adjustment);
        assert.deepEqual(confirmed.getMap(root).get('composition'), composition);
      } finally {
        confirmed.destroy();
      }
      assert.equal(
        (await service.request(f.path + '/assets/' + mask, { method: 'DELETE', token: reserve.token })).status,
        409,
      );
    } finally {
      doc.destroy();
    }
  });
}
