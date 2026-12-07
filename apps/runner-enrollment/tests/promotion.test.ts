import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { fixture, login, proof, start } from './fixture.ts';
import type { Promotion } from '../src/types.ts';
afterEach(() => mock.restoreAll());
test('a verified Lite runner upgrades in place after its installer changes toolchains', async () => {
  let name = '';
  let busy = true;
  const native = ['self-hosted', 'macOS', 'ARM64'];
  let labels = [...native, 'lite'];
  const setup = fixture((url, init) => {
    if (url.endsWith('/runners/123'))
      return Response.json({
        id: 123,
        name,
        status: 'online',
        busy,
        labels: labels.map((label) => ({ name: label })),
      });
    if (url.includes('/runner-groups/1/runners?')) return Response.json({ runners: [{ id: 123 }] });
    if (url.endsWith('/runners/123/labels') && init?.method === 'PUT') {
      labels = [...native, ...JSON.parse(String(init.body)).labels];
      return Response.json({ labels: labels.map((label) => ({ name: label })) });
    }
  });
  const created = await start(setup, 'lite');
  const auth = await login(setup, created.id);
  await setup.send(`/oauth/callback?state=${auth.state}&code=code`, { headers: { Cookie: auth.cookie } });
  const poll = await setup.send(`/v1/enrollments/${created.id}`, { headers: proof(created.secret) });
  name = ((await poll.json()) as { runnerName: string }).runnerName;
  assert.equal(
    (
      await setup.send(`/v1/enrollments/${created.id}/complete`, {
        method: 'POST',
        headers: { ...proof(created.secret), 'Content-Type': 'application/json' },
        body: JSON.stringify({ runnerId: 123, runnerName: name }),
      })
    ).status,
    200,
  );
  const path = `/v1/enrollments/${created.id}/promote`;
  const request = (phase: string, secret = created.secret, runnerId = 123) => ({
    method: 'POST',
    headers: { ...proof(secret), 'Content-Type': 'application/json' },
    body: JSON.stringify({ phase, runnerId, runnerName: name }),
  });
  assert.equal((await setup.send(path, request('prepare', 'bad'))).status, 403);
  assert.equal((await setup.send(path, request('prepare', created.secret, 999))).status, 403);
  assert.equal((await setup.send(path, request('complete'))).status, 409);
  labels = ['lite'];
  assert.equal((await setup.send(path, request('prepare'))).status, 409);
  labels = [...native, 'lite'];
  assert.equal((await setup.send(path, request('prepare'))).status, 202);
  assert.deepEqual(labels, [...native, 'upgrading']);
  busy = false;
  assert.equal((await setup.send(path, request('prepare'))).status, 200);
  const store = setup.stores.get(created.id)!;
  await store.delete('session');
  assert.equal((await setup.send(path, request('complete'))).status, 200);
  assert.deepEqual(labels, ['self-hosted', 'macOS', 'ARM64', 'local', 'android']);
  assert.equal((await setup.send(path, request('complete'))).status, 200);
  assert.equal((await store.get<Promotion>('promotion'))?.stage, 'full');
});
test('full registrations do not expose a label-changing capability', async () => {
  const setup = fixture();
  const created = await start(setup);
  assert.equal(
    (
      await setup.send(`/v1/enrollments/${created.id}/promote`, {
        method: 'POST',
        headers: { ...proof(created.secret), 'Content-Type': 'application/json' },
        body: JSON.stringify({ phase: 'prepare', runnerId: 1, runnerName: 'foreign' }),
      })
    ).status,
    404,
  );
});
