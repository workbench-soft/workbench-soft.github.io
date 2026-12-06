import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const built = await build({
  stdin: {
    contents: "export * from './worker/capability'; export {bodyBytes} from './worker/bytes';",
    resolveDir: fileURLToPath(new URL('..', import.meta.url)),
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'neutral',
});
const { authorizeCapability, isCapabilityRecord, issueCapability, bodyBytes } = await import(
  'data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64')
);
const room = 'a'.repeat(32),
  now = 100,
  expiry = 200;

// Ported from PR #527 to exercise the single policy used by the deployed Worker.
test('capabilities use distinct opaque secrets and persist hashes only', async () => {
  const first = await issueCapability(room, { kind: 'member', role: 'owner' }, expiry, now);
  const second = await issueCapability(room, { kind: 'member', role: 'owner' }, expiry, now);
  assert.match(first.token, /^[a-f0-9]{64}$/);
  assert.notEqual(first.token, second.token);
  assert.notEqual(first.record.hash, first.token);
  assert.equal(JSON.stringify(first.record).includes(first.token), false);
  assert.equal(isCapabilityRecord(first.record), true);
});
test('capabilities enforce artwork, asset and management roles', async () => {
  const actions = ['read', 'write', 'readAsset', 'uploadAsset', 'manage', 'redeem'];
  for (const [role, allowed] of [
    ['owner', [true, true, true, true, true, false]],
    ['editor', [true, true, true, true, false, false]],
    ['viewer', [true, false, true, false, false, false]],
  ]) {
    const { token, record } = await issueCapability(room, { kind: 'member', role }, expiry, now);
    assert.deepEqual(
      await Promise.all(actions.map((action) => authorizeCapability(record, token, room, action, now))),
      allowed,
    );
  }
});
test('an invitation never grants document or asset access', async () => {
  const { token, record } = await issueCapability(room, { kind: 'invite', role: 'editor' }, expiry, now);
  for (const action of ['read', 'write', 'readAsset', 'uploadAsset', 'manage'])
    assert.equal(await authorizeCapability(record, token, room, action, now), false);
  assert.equal(await authorizeCapability(record, token, room, 'redeem', now), true);
});
test('corrupt records, wrong rooms/secrets and invalid deadlines fail closed', async () => {
  const { token, record } = await issueCapability(room, { kind: 'member', role: 'owner' }, expiry, now);
  for (const args of [
    [record, token, 'b'.repeat(32), 'read', now],
    [record, 'b'.repeat(64), room, 'read', now],
    [record, token, room, 'read', expiry],
    [undefined, token, room, 'read', now],
    [{ ...record, role: 'admin' }, token, room, 'read', now],
    [record, room, room, 'read', now],
    [record, token, room, 'read', NaN],
  ])
    assert.equal(await authorizeCapability(...args), false);
  assert.equal(isCapabilityRecord({ kind: 'invite', role: 'owner' }), false);
  await assert.rejects(issueCapability(room, { kind: 'member', role: 'owner' }, now, now));
  await assert.rejects(issueCapability('invalid', { kind: 'member', role: 'owner' }, expiry, now));
});
test('slow and oversized body reads terminate with bounded resource use', async () => {
  let cancelled = false;
  const stalled = new ReadableStream({
    cancel() {
      cancelled = true;
    },
  });
  const request = new Request('https://paint.test', { method: 'POST', body: stalled, duplex: 'half' });
  await assert.rejects(bodyBytes(request, 4, 20), (error) => error.status === 408 && error.reason === 'body-timeout');
  assert.equal(cancelled, true);
  await assert.rejects(
    bodyBytes(new Request('https://paint.test', { method: 'POST', body: '12345' }), 4),
    (error) => error.status === 413,
  );
});
