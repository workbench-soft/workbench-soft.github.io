import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { credentialedWorker } from './runtime-credential-fixture.mjs';

const origin = 'https://runners.workbench-soft.com';
const { worker, state } = credentialedWorker();
const send = (path, init) => worker.dispatchFetch(origin + path, init);

async function authorize() {
  const secret = randomBytes(32).toString('base64url');
  const created = await send('/v1/enrollments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      machineName: 'Runtime member',
      platform: 'win',
      arch: 'x64',
      clientSecretHash: createHash('sha256').update(secret).digest('hex'),
    }),
  });
  assert.equal(created.status, 201);
  const { id } = await created.json();
  const form = await send(`/authorize/${id}`);
  const cookie = form.headers.get('Set-Cookie').split(';')[0];
  const csrf = (await form.text()).match(/name="csrf" value="([^"]+)"/)[1];
  const consent = await send(`/authorize/${id}`, {
    method: 'POST',
    headers: { Cookie: cookie, Origin: origin, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ csrf, consent: 'connect' }),
    redirect: 'manual',
  });
  assert.equal(consent.status, 303);
  const oauthState = new URL(consent.headers.get('Location')).searchParams.get('state');
  const callbackPath = `/oauth/callback?state=${oauthState}&code=runtime-code`;
  const callback = () => send(callbackPath, { headers: { Cookie: cookie } });
  return { id, secret, callback };
}

try {
  assert.deepEqual(await (await send('/health')).json(), { ready: true });
  const good = await authorize();
  assert.equal((await good.callback()).status, 200);
  const headers = { Authorization: `Bearer ${good.secret}` };
  const delivered = await send(`/v1/enrollments/${good.id}`, { headers });
  assert.equal(delivered.status, 200);
  assert.equal((await delivered.json()).token, 'synthetic-registration');
  assert.equal((await send(`/v1/enrollments/${good.id}`, { headers })).status, 410);
  state.redirectOAuth = true;
  assert.equal((await (await authorize()).callback()).status, 503);
  state.rejectGroup = true;
  state.redirectOAuth = false;
  assert.equal((await (await authorize()).callback()).status, 503);
  assert.equal(state.requests.filter((url) => url.endsWith('/registration-token')).length, 1);
  assert.equal(
    state.requests.some((url) => url.includes('invalid.example')),
    false,
  );
  console.log('Credentialed Worker runtime passed: readiness, OAuth, one-time tokens, blocked redirects.');
} finally {
  await worker.dispose();
}
