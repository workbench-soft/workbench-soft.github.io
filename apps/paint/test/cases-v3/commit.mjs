import { assert, successful, cloneDoc, change } from '../helpers.mjs';
import { upload } from '../v2-helpers.mjs';
import { roots, envelope } from '../v2-document.mjs';
import { edit, entry, root, send, stack, state, value } from '../v3-fixture.mjs';

export async function run(t, context) {
  const { service, f, editor, viewer, peer } = context;
  const key = 'layer:' + f.layerId;
  await t.test('commits exact feather coverage, rejects unauthorized and conflicting commands', async () => {
    const coverage = Uint8Array.of(0, 0, 0, 0, 0, 0, 0, 64, 0, 0, 0, 128, 0, 0, 0, 255);
    const mask = await upload(service, f, coverage, 2, 2);
    const invalid = coverage.slice();
    invalid[0] = 1;
    const badMask = await upload(service, f, invalid, 2, 2);
    const current = await state(service, f);
    const owner = f.data.member.id;
    const proposed = entry(owner, stack(1, mask));
    const body = edit(current, key, proposed);
    assert.equal((await send(service, f, body, viewer.token)).status, 403);
    assert.equal((await send(service, f, body, editor.token)).status, 403);
    assert.equal((await send(service, f, edit(current, key, entry(owner, stack(1, badMask))))).status, 400);
    assert.equal((await send(service, f, edit(current, key, proposed, { expectedRevision: 0 }))).status, 409);
    const mixed = cloneDoc(current);
    const update = change(mixed, () => {
      mixed.getMap(root).set(key, proposed);
      mixed.getMap(roots.layers).get(f.layerId).set('name', 'Layer');
    });
    assert.equal((await send(service, f, envelope(mixed, update, { expectedRevision: current.revision }))).status, 409);
    mixed.destroy();
    const ack = await successful(await send(service, f, body));
    assert.equal(ack.durable, true);
    assert.equal(ack.revision, current.revision + 1);
    assert.deepEqual(await successful(await send(service, f, body)), ack);
    const message = await peer.wait((message) => message.type === 'update' && message.id === body.id);
    assert.equal(message.revision, ack.revision);
    assert.deepEqual(value(await state(service, f, viewer.token), key).stack.records[0].mask.asset, mask);
    assert.deepEqual(
      new Uint8Array(
        await (
          await service.request(f.path + '/assets/' + mask, {
            token: viewer.token,
          })
        ).arrayBuffer(),
      ),
      coverage,
    );
    assert.equal(
      (await service.request(f.path + '/assets/' + mask, { method: 'DELETE', token: f.ownerToken })).status,
      409,
    );
    context.mask = mask;
    context.proposed = proposed;
    context.body = body;
    context.ack = ack;
  });
}
