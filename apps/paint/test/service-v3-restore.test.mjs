import { test } from 'node:test';
import { assert, startService, successful, socket, cloneDoc } from './helpers.mjs';
import { document, layer, roots, patch, envelope } from './v2-document.mjs';
import { negotiated, state, value, edit, entry, send, stack, root } from './v3-fixture.mjs';
import { checkpointFixture } from './v3-generation-fixture.mjs';

test('V3 restore verifies retained artwork and preserves the replaced generation', { timeout: 120_000 }, async (t) => {
  const raw = await startService({ enableV3: true, enableV3Generations: true });
  t.after(() => raw.close());
  const service = negotiated(raw);
  const g = await checkpointFixture(service);
  const { f, key, adjustment, composition, owner, editor, viewer, asset, mask, submit } = g;
  t.after(() => {
    f.doc.destroy();
    g.candidate.destroy();
  });
  await successful(await submit(g.request()));
  const replacement = entry(owner, stack(2));
  await successful(await send(service, f, edit(await state(service, f), key, replacement)));
  const beforeStroke = await state(service, f);
  const painted = cloneDoc(beforeStroke);
  try {
    const { operation, update } = patch(painted, f.layerId, owner, 0, [0, 255, 0, 255]);
    await successful(
      await send(service, f, envelope(painted, update, { id: operation.id, expectedRevision: beforeStroke.revision })),
    );
  } finally {
    painted.destroy();
  }
  const current = await state(service, f);
  function request(layerAsset = asset, correction = adjustment, epoch = 3, revision = current.revision) {
    const candidate = document(epoch, 8, 8, [layer(f.layerId, owner, layerAsset)]);
    try {
      candidate.getMap(root).set('schema', 1);
      candidate.getMap(root).set(key, correction);
      candidate.getMap(root).set('composition', composition);
      return g.request(candidate, { reason: 'restore', expectedEpoch: epoch - 1, expectedRevision: revision });
    } finally {
      candidate.destroy();
    }
  }
  const body = request();
  assert.equal((await submit(body, viewer.token)).status, 403);
  assert.equal((await submit({ ...body, retainPrevious: false }, editor.token)).status, 403);
  assert.equal((await submit({ ...body, expectedRevision: current.revision - 1 })).status, 409);
  assert.equal((await submit(request(null))).status, 409);
  assert.equal((await submit(request(asset, replacement))).status, 409);
  assert.equal((await submit(request(asset, { ...adjustment, author: owner }))).status, 409);
  assert.equal((await state(service, f)).revision, current.revision);
  const peer = await socket(service, f, viewer.token, 'paint.v3');
  t.after(() => peer.close());
  await peer.wait((message) => message.type === 'state');
  const ack = await successful(await submit(body, editor.token));
  assert.deepEqual(ack, { v: 1, type: 'ack', id: body.id, epoch: 3, revision: current.revision + 1, durable: true });
  const event = await peer.wait((message) => message.type === 'generation' && message.id === body.id);
  assert.equal(event.reason, 'restore');
  assert.equal(event.epoch, 3);
  const restored = await state(service, f);
  assert.deepEqual(value(restored, key), adjustment);
  assert.deepEqual(value(restored, 'composition'), composition);
  const doc = cloneDoc(restored);
  try {
    assert.equal(doc.getArray(roots.raster).length, 0);
    assert.equal(doc.getMap(roots.layers).get(f.layerId).get('asset'), asset);
  } finally {
    doc.destroy();
  }
  const previous = await successful(await service.request(f.path + '/generations/2', { token: viewer.token }));
  assert.equal(previous.update, current.update);
  assert.equal(previous.revision, current.revision);
  assert.deepEqual(value(previous, key), replacement);
  peer.close();
  await raw.restart();
  assert.deepEqual(await successful(await submit(body, editor.token)), ack);
  assert.deepEqual(value(await state(service, f), key), adjustment);
  const deletion = { method: 'DELETE', token: f.ownerToken };
  assert.equal((await service.request(f.path + '/assets/' + mask, deletion)).status, 409);
  const retire = { method: 'DELETE', token: f.ownerToken, json: { expectedRevision: ack.revision } };
  assert.equal((await service.request(f.path + '/generations/2', retire)).status, 204);
  assert.equal((await submit(request(asset, adjustment, 4, ack.revision))).status, 409);
  assert.deepEqual(await successful(await submit(body, editor.token)), ack);
});
