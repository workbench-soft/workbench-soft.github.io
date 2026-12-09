import { test } from 'node:test';
import { assert, cloneDoc, socket, startService, successful } from './helpers.mjs';
import { document, layer, roots } from './v2-document.mjs';
import { upload } from './v2-helpers.mjs';
import { negotiated, root, state, value } from './v3-fixture.mjs';
import { checkpointFixture } from './v3-generation-fixture.mjs';

test('V3 resize retains editable artwork', { timeout: 120_000 }, async (t) => {
  const runtime = await startService({ enableV3: true, enableV3Generations: true });
  t.after(() => runtime.close());
  const service = negotiated(runtime);
  const g = await checkpointFixture(service);
  const { f, owner, editor, viewer, current, mask, adjustment, composition, key, request, submit } = g;
  t.after(() => {
    f.doc.destroy();
    g.candidate.destroy();
  });
  const id = 'c'.repeat(32);
  const width = 16;
  const height = 12;
  const pixels = new Uint8Array(width * height * 4);
  pixels.set([19, 37, 79, 255], (width + 1) * 4);
  const asset = await upload(service, f, pixels, width, height);
  const resizedLayer = layer(id, editor.member.id, asset);
  function resize(layers = [resizedLayer], adjusted = false) {
    const candidate = document(2, width, height, layers);
    try {
      candidate.getMap(root).set('schema', 1);
      if (adjusted) candidate.getMap(root).set('composition', composition);
      return request(candidate, { reason: 'resize', retainPrevious: true });
    } finally {
      candidate.destroy();
    }
  }
  const body = resize();
  assert.equal((await submit(body, viewer.token)).status, 403);
  assert.equal((await submit({ ...body, expectedRevision: current.revision - 1 }, editor.token)).status, 409);
  assert.equal((await submit({ ...body, retainPrevious: false }, editor.token)).status, 409);
  assert.equal((await submit(resize([layer(id, owner, asset)]), editor.token)).status, 403);
  assert.equal((await submit(resize([layer(f.layerId, editor.member.id, asset)]), editor.token)).status, 409);
  assert.equal((await submit(resize([resizedLayer], true), editor.token)).status, 409);
  assert.equal((await submit(resize([layer(id, editor.member.id, g.asset)]), editor.token)).status, 400);
  assert.equal((await state(service, f)).revision, current.revision);

  const peer = await socket(service, f, viewer.token, 'paint.v3');
  t.after(() => peer.close());
  await peer.wait((event) => event.type === 'state');
  const receipt = await successful(await submit(body, editor.token));
  assert.deepEqual(receipt, {
    v: 1,
    type: 'ack',
    id: body.id,
    epoch: 2,
    revision: current.revision + 1,
    durable: true,
  });
  const event = await peer.wait((message) => message.type === 'generation' && message.id === body.id);
  assert.equal(event.reason, 'resize');
  assert.equal(event.documentVersion, 3);
  const next = cloneDoc(await state(service, f, viewer.token));
  try {
    assert.deepEqual(next.getMap(roots.metadata).get('header'), { version: 1, width, height });
    assert.deepEqual([...next.getMap(roots.layers).keys()], [id]);
    assert.equal(next.getMap(roots.layers).get(id).get('asset'), asset);
    assert.deepEqual([...next.getMap(root).keys()], ['schema']);
  } finally {
    next.destroy();
  }
  const retained = await successful(await service.request(f.path + '/generations/1', { token: viewer.token }));
  assert.equal(retained.update, current.update);
  assert.deepEqual(value(retained, key), adjustment);
  assert.deepEqual(value(retained, 'composition'), composition);
  const deletion = { method: 'DELETE', token: f.ownerToken };
  assert.equal((await service.request(f.path + '/assets/' + mask, deletion)).status, 409);
  assert.equal((await service.request(f.path + '/assets/' + asset)).status, 403);
  const authorized = await service.request(f.path + '/assets/' + asset, { token: viewer.token });
  assert.equal(authorized.status, 200);
  assert.deepEqual(new Uint8Array(await authorized.arrayBuffer()), pixels);

  peer.close();
  await runtime.restart();
  assert.deepEqual(await successful(await submit(body, editor.token)), receipt);
  const restore = cloneDoc({ update: request().update });
  try {
    restore.getMap(roots.metadata).set('epoch', 3);
    const restoreBody = request(restore, {
      reason: 'restore',
      expectedEpoch: receipt.epoch,
      expectedRevision: receipt.revision,
    });
    await successful(await submit(restoreBody, editor.token));
  } finally {
    restore.destroy();
  }
  const restored = await state(service, f);
  assert.equal(restored.epoch, 3);
  assert.deepEqual(value(restored, key), adjustment);
  assert.deepEqual(value(restored, 'composition'), composition);
});
