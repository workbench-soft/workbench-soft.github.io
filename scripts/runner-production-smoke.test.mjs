import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkRunnerProduction, urls } from './runner-production-smoke.mjs';

const page = `<code id="mac-command">setup-runner.sh</code>
<code id="windows-command">setup-runner.ps1</code>
<p>Lite starts with 8 GiB free</p>`;
const bodies = {
  health: JSON.stringify({ ready: true }),
  page,
  mac: 'WBS_RUNNER_PROFILE=lite; WBS_RUNNER_PROFILE=full',
  windows: 'Lite needs 8 GiB; Full needs 35 GiB',
};
function server(overrides = {}) {
  const input = { ...bodies, ...overrides };
  return async (url, init) => {
    assert.equal(init.redirect, 'error');
    assert.ok(init.signal);
    const key = Object.keys(urls).find((name) => urls[name] === url);
    assert.ok(key, 'Only public production URLs are queried');
    if (input[key] instanceof Response) return input[key];
    return new Response(input[key], { status: 200 });
  };
}
test('healthy public production passes and reports each endpoint', async () => {
  const messages = [];
  const result = await checkRunnerProduction(server(), (message) => messages.push(message));
  assert.equal(result.ready, true);
  assert.equal(messages.length, 1);
});
test('a pending owner setup is not reported as healthy', async () => {
  await assert.rejects(
    checkRunnerProduction(server({ health: '{"ready":false}' }), () => {}),
    /not ready/,
  );
});
test('stale website commands fail even when service is ready', async () => {
  await assert.rejects(
    checkRunnerProduction(server({ page: '<p>outdated</p>' }), () => {}),
    /mac-command/,
  );
});
test('a missing Lite-to-Full installer fails the smoke', async () => {
  await assert.rejects(
    checkRunnerProduction(server({ windows: 'Legacy Full only' }), () => {}),
    /Lite needs 8 GiB/,
  );
});
test('network and HTTP failures are identified without masking other endpoints', async () => {
  const request = server({ mac: new Response('unavailable', { status: 503 }) });
  await assert.rejects(
    checkRunnerProduction(request, () => {}),
    /production endpoints failed/,
  );
});
test('a redirect is forbidden for every public production check', async () => {
  await assert.rejects(
    checkRunnerProduction(
      async (url, init) => {
        assert.equal(init.redirect, 'error');
        throw new Error('unexpected redirect');
      },
      () => {},
    ),
    /production endpoints failed/,
  );
});
