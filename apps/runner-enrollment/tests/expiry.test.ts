import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { fixture, login, proof, start } from './fixture.ts';
import { randomSecret } from '../src/crypto.ts';
import type { Session } from '../src/types.ts';
afterEach(() => mock.restoreAll());
test('the client proof is required and never grants access to another enrollment', async () => {
  const setup = fixture();
  const created = await start(setup);
  const path = `/v1/enrollments/${created.id}`;
  assert.equal((await setup.send(path)).status, 403);
  assert.equal((await setup.send(path, { headers: proof(randomSecret()) })).status, 403);
  assert.equal((await setup.send(path, { headers: proof(created.secret) })).status, 202);
});
test('expired sessions are deleted before any credential can be delivered', async () => {
  const setup = fixture();
  const created = await start(setup);
  const storage = setup.stores.get(created.id)!;
  const session = (await storage.get<Session>('session'))!;
  session.expiresAt = Date.now() - 1;
  await storage.put('session', session);
  assert.equal((await setup.send(`/v1/enrollments/${created.id}`, { headers: proof(created.secret) })).status, 410);
  assert.equal(await storage.get('session'), undefined);
});
test('expired registration tokens are rejected without delivery', async () => {
  const setup = fixture((url) =>
    url.endsWith('/registration-token')
      ? Response.json({ token: 'expired-secret', expires_at: new Date(Date.now() - 1).toISOString() })
      : undefined,
  );
  const created = await start(setup);
  const auth = await login(setup, created.id);
  assert.equal(
    (await setup.send(`/oauth/callback?state=${auth.state}&code=code`, { headers: { Cookie: auth.cookie } })).status,
    503,
  );
  const response = await setup.send(`/v1/enrollments/${created.id}`, { headers: proof(created.secret) });
  assert.equal(response.status, 403);
  assert.doesNotMatch(await response.text(), /expired-secret/);
});
test('a token that expires while waiting for polling is not delivered', async () => {
  const setup = fixture();
  const created = await start(setup);
  const storage = setup.stores.get(created.id)!;
  const session = (await storage.get<Session>('session'))!;
  session.stage = 'ready';
  session.credential = { token: 'expired-secret', expiresAt: new Date(Date.now() - 1).toISOString() };
  await storage.put('session', session);
  const response = await setup.send(`/v1/enrollments/${created.id}`, { headers: proof(created.secret) });
  assert.equal(response.status, 410);
  assert.doesNotMatch(await response.text(), /expired-secret/);
});
