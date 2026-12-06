import assert from 'node:assert/strict';
import { test } from 'node:test';
import { provisionPaintBucket } from '../scripts/provision.mjs';

const account = '1'.repeat(32),
  credential = 'test-capability-never-log-this';
const response = (result, status = 200) =>
  Response.json(
    { success: status < 400, result, errors: status >= 400 ? [{ code: 10000, message: credential }] : [] },
    { status },
  );
function fixture(responses) {
  const calls = [];
  const request = async (url, init) => {
    calls.push({ url, method: init.method });
    assert.equal(init.redirect, 'error');
    assert.equal(init.headers.Authorization, 'Bearer ' + credential);
    assert.ok(responses.length);
    return responses.shift();
  };
  return { calls, run: () => provisionPaintBucket({ account, credential, request }) };
}
test('provisioning reuses a private bucket without mutations', async () => {
  const f = fixture([
    response({ name: 'workbench-paint-private' }),
    response({ enabled: false }),
    response({ domains: [] }),
  ]);
  assert.deepEqual(await f.run(), { bucket: 'workbench-paint-private' });
  assert.ok(f.calls.every((call) => call.method === 'GET'));
});
test('provisioning creates a missing bucket once and rechecks both public-access surfaces', async () => {
  const f = fixture([
    response(null, 404),
    response({ name: 'workbench-paint-private' }),
    response({ name: 'workbench-paint-private' }),
    response({ enabled: false }),
    response({ domains: [] }),
  ]);
  await f.run();
  assert.deepEqual(
    f.calls.map((call) => call.method),
    ['GET', 'POST', 'GET', 'GET', 'GET'],
  );
});
test('provisioning fails closed on public or unrecognized R2 policies', async () => {
  for (const managed of [{ enabled: true }, {}])
    await assert.rejects(fixture([response({}), response(managed)]).run(), /r2.dev/);
  for (const custom of [{ domains: [{ enabled: true }] }, { domains: [{}] }, {}])
    await assert.rejects(
      fixture([response({}), response({ enabled: false }), response(custom)]).run(),
      /custom domain/,
    );
});
test('missing R2 permission reports the specific blocker without secret or response text', async () => {
  await assert.rejects(
    fixture([response(null, 403)]).run(),
    (error) => error.message.includes('Workers R2 Storage Write') && !error.message.includes(credential),
  );
  await assert.rejects(
    provisionPaintBucket({
      account,
      credential: '\n' + credential,
      request: () => assert.fail('Must not send invalid credentials'),
    }),
    (error) => !error.message.includes(credential),
  );
});
