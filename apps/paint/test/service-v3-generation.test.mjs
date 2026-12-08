import { test } from 'node:test';
import { assert, startService, successful, socket, cloneDoc } from './helpers.mjs';
import { roots } from './v2-document.mjs';
import { negotiated, state, value, edit, entry, send, stack } from './v3-fixture.mjs';
import { checkpointFixture, alteredCandidate } from './v3-generation-fixture.mjs';

test(
  'real Workers v3 checkpoint retains raw pixels, exact corrections and the previous generation',
  { timeout: 120_000 },
  async (t) => {
    const raw = await startService({ enableV3: true, enableV3Generations: true });
    t.after(() => raw.close());
    const service = negotiated(raw);
    const g = await checkpointFixture(service);
    const { f, key, adjustment, composition, owner, editor, viewer, current, asset, mask, request, submit } = g;
    t.after(() => {
      f.doc.destroy();
      g.candidate.destroy();
    });
    const peer = await socket(service, f, editor.token, 'paint.v3');
    t.after(() => peer.close());
    await peer.wait((message) => message.type === 'state');
    const body = request();
    assert.equal((await submit(body, viewer.token)).status, 403);
    assert.equal((await submit(body, editor.token)).status, 403);
    assert.equal((await submit({ ...body, expectedRevision: current.revision - 1 })).status, 409);
    assert.equal((await submit({ ...body, reason: 'resize' })).status, 409);
    assert.equal((await submit({ ...body, reason: 'restore' })).status, 409);
    assert.equal(
      (await raw.request(f.path + '/generations', { method: 'POST', token: f.ownerToken, json: body })).status,
      409,
    );
    const invalid = [
      alteredCandidate(g, (_doc, corrections) => corrections.delete(key)),
      alteredCandidate(g, (_doc, corrections) => corrections.set(key, { ...adjustment, stack: stack(1) })),
      alteredCandidate(g, (_doc, corrections) => corrections.set(key, { ...adjustment, author: owner })),
      alteredCandidate(g, (_doc, corrections) => corrections.set('composition', { ...composition, stack: stack(1) })),
      alteredCandidate(g, (_doc, _corrections, fields) => fields.set('asset', null)),
    ];
    for (const candidate of invalid) assert.equal((await submit(candidate)).status, 409);
    assert.equal((await state(service, f)).revision, current.revision);
    const ack = await successful(await submit(body));
    assert.deepEqual(ack, { v: 1, type: 'ack', id: body.id, epoch: 2, revision: current.revision + 1, durable: true });
    assert.deepEqual(await successful(await submit(body)), ack);
    const event = await peer.wait((message) => message.type === 'generation' && message.id === body.id);
    assert.equal(event.documentVersion, 3);
    assert.equal(event.epoch, 2);
    assert.equal(event.revision, ack.revision);
    const after = await state(service, f, viewer.token);
    assert.equal(after.epoch, 2);
    assert.deepEqual(value(after, key), adjustment);
    assert.deepEqual(value(after, 'composition'), composition);
    const doc = cloneDoc(after);
    try {
      assert.equal(doc.getArray(roots.raster).length, 0);
      assert.equal(doc.getMap(roots.layers).get(f.layerId).get('asset'), asset);
    } finally {
      doc.destroy();
    }
    const retained = await successful(await service.request(f.path + '/generations', { token: viewer.token }));
    assert.equal(retained.retained[0].epoch, 1);
    const archived = await successful(await service.request(f.path + '/generations/1', { token: viewer.token }));
    assert.equal(archived.documentVersion, 3);
    assert.equal(archived.epoch, 1);
    assert.deepEqual(value(archived, 'composition'), composition);
    assert.equal(archived.revision, current.revision);
    const old = cloneDoc(archived);
    try {
      assert.equal(old.getArray(roots.raster).length, 1);
    } finally {
      old.destroy();
    }
    assert.deepEqual(value(archived, key), adjustment);
    const deletion = { method: 'DELETE', token: f.ownerToken };
    assert.equal((await service.request(f.path + '/assets/' + mask, deletion)).status, 409);
    peer.close();
    await raw.restart();
    assert.deepEqual(await successful(await submit(body)), ack);
    assert.deepEqual(value(await state(service, f), key), adjustment);
    const updated = edit(await state(service, f), key, entry(owner, stack(2, mask)));
    await successful(await send(service, f, updated));
    assert.equal((await send(service, f, edit(await state(service, f), key, adjustment), editor.token)).status, 409);
    const latest = await state(service, f);
    const retire = { method: 'DELETE', token: f.ownerToken, json: { expectedRevision: latest.revision } };
    assert.equal((await service.request(f.path + '/generations/1', { ...retire, token: viewer.token })).status, 403);
    assert.equal((await service.request(f.path + '/generations/1', retire)).status, 204);
    assert.equal((await service.request(f.path + '/generations/1', { token: viewer.token })).status, 404);
    assert.equal((await service.request(f.path + '/assets/' + mask, deletion)).status, 409);
  },
);
