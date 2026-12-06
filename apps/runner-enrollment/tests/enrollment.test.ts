import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { fixture, login, proof, start } from './fixture.ts';
import type { Session } from '../src/types.ts';
afterEach(() => mock.restoreAll());
test('an active member approves a computer and receives the credential exactly once', async () => {
  const setup = fixture();
  const created = await start(setup);
  assert.equal(created.response.status, 201);
  const auth = await login(setup, created.id);
  assert.equal(auth.redirected.status, 303);
  assert.equal(auth.authUrl.searchParams.get('code_challenge_method'), 'S256');
  const approved = await setup.send(`/oauth/callback?state=${auth.state}&code=valid-code`, {
    headers: { Cookie: auth.cookie },
  });
  assert.equal(approved.status, 200);
  assert.match(await approved.text(), /Computer approved/);
  const responses = await Promise.all(
    [1, 2].map(() => setup.send(`/v1/enrollments/${created.id}`, { headers: proof(created.secret) })),
  );
  assert.deepEqual(responses.map((response) => response.status).sort(), [200, 410]);
  const data = (await responses.find((response) => response.status === 200)!.json()) as Record<string, unknown>;
  assert.equal(data.token, 'registration-token-secret');
  assert.equal(data.org, 'workbench-soft');
  assert.equal(data.runnerGroup, 'Default');
  assert.match(String(data.runnerName), /^Fresh-Mac-geepy-tea-[a-f0-9]{8}$/);
  const stored = await setup.stores.get(created.id)!.get<Session>('session');
  assert.equal(stored?.stage, 'consumed');
  assert.equal(stored?.credential, undefined);
  assert.equal(stored?.stateHash, undefined);
  assert.equal(stored?.verifier, undefined);
  assert.doesNotMatch(
    JSON.stringify(stored),
    /user-token-not-for-storage|app-installation-token|registration-token-secret/,
  );
});
test('polling before consent remains pending without creating a runner credential', async () => {
  const setup = fixture();
  const created = await start(setup);
  const response = await setup.send(`/v1/enrollments/${created.id}`, { headers: proof(created.secret) });
  assert.equal(response.status, 202);
  assert.deepEqual(await response.json(), { status: 'pending' });
  assert.equal(setup.requests.filter((url) => url.endsWith('/registration-token')).length, 0);
});
test('pending, nonmember and failed GitHub verification never mint runner credentials', async (context) => {
  for (const mode of ['pending', 'outsider', 'failed'])
    await context.test(mode, async () => {
      const setup = fixture((url) => {
        if (!url.includes('/memberships/')) return;
        if (mode === 'pending') return Response.json({ state: 'pending', organization: { login: 'workbench-soft' } });
        return Response.json({ message: 'private upstream detail' }, { status: mode === 'outsider' ? 404 : 500 });
      });
      const created = await start(setup);
      const auth = await login(setup, created.id);
      const response = await setup.send(`/oauth/callback?state=${auth.state}&code=code`, {
        headers: { Cookie: auth.cookie },
      });
      assert.equal(response.status, mode === 'failed' ? 503 : 403);
      assert.doesNotMatch(await response.text(), /private upstream detail/);
      const denied = await setup.send(`/v1/enrollments/${created.id}`, { headers: proof(created.secret) });
      assert.equal(denied.status, 403);
      assert.equal(((await denied.json()) as { status: string }).status, 'denied');
      assert.equal(
        setup.requests.some((url) => url.endsWith('/registration-token')),
        false,
      );
      setup.transport.mock.restore();
    });
});
