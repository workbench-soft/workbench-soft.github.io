import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { fixture, login, proof, start } from './fixture.ts';
import type { Session } from '../src/types.ts';
afterEach(() => mock.restoreAll());
test('confirms the exact online runner in the Default group and accepts safe retries', async () => {
  let runnerName = '';
  const setup = fixture((url) => {
    if (url.endsWith('/runners/123')) return Response.json({ id: 123, name: runnerName, status: 'online' });
    if (url.includes('/runner-groups/1/runners?')) return Response.json({ runners: [{ id: 123 }] });
  });
  const created = await start(setup);
  const auth = await login(setup, created.id);
  await setup.send(`/oauth/callback?state=${auth.state}&code=code`, { headers: { Cookie: auth.cookie } });
  const credential = await setup.send(`/v1/enrollments/${created.id}`, { headers: proof(created.secret) });
  runnerName = ((await credential.json()) as { runnerName: string }).runnerName;
  const request = {
    method: 'POST',
    headers: { ...proof(created.secret), 'Content-Type': 'application/json' },
    body: JSON.stringify({ runnerName, runnerId: 123 }),
  };
  const path = `/v1/enrollments/${created.id}/complete`;
  for (let retry = 0; retry < 2; retry++) {
    const response = await setup.send(path, request);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'online' });
  }
  assert.equal(
    (await setup.send(path, { ...request, body: JSON.stringify({ runnerName, runnerId: 456 }) })).status,
    403,
  );
  const stored = await setup.stores.get(created.id)!.get<Session>('session');
  assert.equal(stored?.credential, undefined);
  assert.equal(stored?.runnerId, 123);
});
test('offline, missing, foreign and incorrectly grouped runners cannot report success', async (context) => {
  for (const mode of ['offline', 'missing', 'foreign', 'other-group'])
    await context.test(mode, async () => {
      let name = '';
      const setup = fixture((url) => {
        if (url.endsWith('/runners/123'))
          return mode === 'missing'
            ? Response.json({}, { status: 404 })
            : Response.json({
                id: 123,
                name: mode === 'foreign' ? 'someone-else' : name,
                status: mode === 'offline' ? 'offline' : 'online',
              });
        if (url.includes('/runner-groups/1/runners?')) return Response.json({ runners: [] });
      });
      const created = await start(setup);
      const auth = await login(setup, created.id);
      await setup.send(`/oauth/callback?state=${auth.state}&code=code`, { headers: { Cookie: auth.cookie } });
      const response = await setup.send(`/v1/enrollments/${created.id}`, { headers: proof(created.secret) });
      name = ((await response.json()) as { runnerName: string }).runnerName;
      const result = await setup.send(`/v1/enrollments/${created.id}/complete`, {
        method: 'POST',
        headers: { ...proof(created.secret), 'Content-Type': 'application/json' },
        body: JSON.stringify({ runnerId: 123, runnerName: name }),
      });
      assert.equal(result.status, mode === 'foreign' ? 403 : 202);
      setup.transport.mock.restore();
    });
});
