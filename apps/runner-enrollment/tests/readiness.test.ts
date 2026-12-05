import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { fixture, start } from './fixture.ts';
afterEach(() => mock.restoreAll());
test('missing App configuration is fail-closed without contacting GitHub', async () => {
  const setup = fixture();
  delete setup.env.GITHUB_CLIENT_SECRET;
  const health = await setup.send('/health');
  assert.deepEqual(await health.json(), { ready: false });
  assert.equal(health.headers.get('Access-Control-Allow-Origin'), '*');
  assert.equal(health.headers.get('Cache-Control'), 'no-store');
  assert.equal((await start(setup)).response.status, 503);
  assert.equal(setup.requests.length, 0);
});
test('a private Default group is required; missing or public access pauses enrollment', async (context) => {
  for (const mode of ['public', 'missing', 'unknown-policy'])
    await context.test(mode, async () => {
      const setup = fixture((url) => {
        if (!url.includes('/runner-groups?')) return;
        return Response.json({
          runner_groups:
            mode === 'missing'
              ? []
              : [
                  {
                    id: 1,
                    name: 'Default',
                    default: true,
                    inherited: false,
                    ...(mode === 'public' ? { allows_public_repositories: true } : {}),
                  },
                ],
        });
      });
      assert.deepEqual(await (await setup.send('/health')).json(), { ready: false });
      assert.equal((await start(setup)).response.status, 503);
      assert.equal(
        setup.requests.some((url) => url.endsWith('/registration-token')),
        false,
      );
      setup.transport.mock.restore();
    });
});
test('group policy is checked again immediately before credential issuance', async () => {
  let expose = false;
  const setup = fixture((url) => {
    if (expose && url.includes('/runner-groups?'))
      return Response.json({
        runner_groups: [{ id: 1, name: 'Default', default: true, inherited: false, allows_public_repositories: true }],
      });
  });
  const created = await start(setup);
  const { login } = await import('./fixture.ts');
  const auth = await login(setup, created.id);
  expose = true;
  const response = await setup.send(`/oauth/callback?state=${auth.state}&code=code`, {
    headers: { Cookie: auth.cookie },
  });
  assert.equal(response.status, 503);
  assert.equal(
    setup.requests.some((url) => url.endsWith('/registration-token')),
    false,
  );
});
test('health coalesces expensive checks and never reveals configuration', async () => {
  const setup = fixture();
  const responses = await Promise.all([1, 2, 3].map(() => setup.send('/health')));
  for (const response of responses) assert.deepEqual(await response.json(), { ready: true });
  assert.equal(setup.requests.filter((url) => url.endsWith('/installation')).length, 1);
  assert.equal(setup.requests.filter((url) => url.includes('/runner-groups?')).length, 1);
});
