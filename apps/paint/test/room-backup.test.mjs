import { test } from 'node:test';
import { assert, cloneDoc, commitBody, initialized, startService, stroke, successful } from './helpers.mjs';
import { backupCommand } from './room-backup-fixture.mjs';
import { checkpointFixture } from './v3-generation-fixture.mjs';
import { negotiated, root } from './v3-fixture.mjs';
import { commitV2, initializeV2, patch, renderV2, stateV2 } from './v2-helpers.mjs';

const plain = (doc) => doc.getArray('paint:raster:v1').toJSON();
const limit = { timeout: 60_000 };

test('a version 1 room comes back with its strokes', limit, async (t) => {
  const service = await startService();
  t.after(() => service.close());
  const f = await initialized(service);
  const body = commitBody(stroke(f.doc, f.layerId, 3));
  await successful(await service.request(f.path + '/commits', { method: 'POST', token: f.ownerToken, json: body }));
  const tool = await backupCommand((task) => t.after(task), service);
  await tool.backup(f.room, f.ownerToken);
  await tool.restore();
  const { room, token } = await tool.keys();
  assert.notEqual(room, f.room);
  const state = await successful(await service.request(`/rooms/${room}/state`, { token }));
  assert.deepEqual(plain(cloneDoc(state)), plain(f.doc));
});

test('a version 2 room comes back with exact pixels in a new room', limit, async (t) => {
  const service = await startService();
  t.after(() => service.close());
  const f = await initializeV2(service);
  const { update } = patch(f.doc, f.layerId, f.data.member.id);
  await successful((await commitV2(service, f, f.doc, update)).response);
  const tool = await backupCommand((task) => t.after(task), service);
  await tool.backup(f.room, f.ownerToken);
  assert.match((await tool.verify()).stdout, /The backup is complete/);
  const shown = await tool.restore();
  const { room, token, invitation } = await tool.keys();
  assert.ok(!shown.stdout.includes(token) && !shown.stdout.includes(invitation), 'The keys stay off the screen');
  const restored = { path: '/rooms/' + room, ownerToken: token };
  const { doc } = await stateV2(service, restored);
  const pixels = await renderV2(service, f, f.doc, f.layerId);
  assert.deepEqual(await renderV2(service, restored, doc, f.layerId), pixels);
  assert.equal(doc.getArray('paint:raster:v2').length, 0, 'The new room starts without history');
  assert.equal((await stateV2(service, f)).revision, 2, 'The old room does not change');
});

test('a version 3 room comes back with its corrections', limit, async (t) => {
  const service = await startService({ enableV3: true });
  t.after(() => service.close());
  const { f, key, adjustment, composition, editor } = await checkpointFixture(negotiated(service));
  const tool = await backupCommand((task) => t.after(task), service);
  await tool.backup(f.data.room, editor.token);
  await tool.restore();
  const { room, token } = await tool.keys();
  const state = await successful(await negotiated(service).request(`/rooms/${room}/state`, { token }));
  const corrections = cloneDoc(state).getMap(root);
  for (const [name, { stack }] of [
    [key, adjustment],
    ['composition', composition],
  ]) {
    const [actual] = corrections.get(name).stack.records;
    assert.deepEqual(actual.recipe.values, stack.records[0].recipe.values);
    assert.deepEqual(actual.mask, stack.records[0].mask);
  }
});
