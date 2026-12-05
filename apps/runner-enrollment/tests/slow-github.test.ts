import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { fixture, login, proof, start } from './fixture.ts';
import type { Session } from '../src/types.ts';
afterEach(() => mock.restoreAll());
test('a pending poll returns promptly while GitHub authorization is still exchanging', async () => {
  let release!: () => void;
  let started!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const exchanging = new Promise<void>((resolve) => {
    started = resolve;
  });
  const setup = fixture(async (url) => {
    if (!url.endsWith('/login/oauth/access_token')) return;
    started();
    await gate;
    return Response.json({ access_token: 'synthetic-user-token' });
  });
  const created = await start(setup);
  const auth = await login(setup, created.id);
  const callback = setup.send(`/oauth/callback?state=${auth.state}&code=code`, { headers: { Cookie: auth.cookie } });
  await exchanging;
  const polling = setup.send(`/v1/enrollments/${created.id}`, { headers: proof(created.secret) });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const pending = await Promise.race([
      polling,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Pending poll blocked behind GitHub I/O.')), 1000);
      }),
    ]);
    assert.equal(pending.status, 202);
    assert.deepEqual(await pending.json(), { status: 'pending' });
    assert.equal((await setup.stores.get(created.id)!.get<Session>('session'))?.stage, 'exchanging');
  } finally {
    clearTimeout(timer);
    release();
  }
  assert.equal((await callback).status, 200);
  const ready = await setup.send(`/v1/enrollments/${created.id}`, { headers: proof(created.secret) });
  assert.equal(ready.status, 200);
});
