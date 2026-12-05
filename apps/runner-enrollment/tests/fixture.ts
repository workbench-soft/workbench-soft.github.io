import { generateKeyPairSync } from 'node:crypto';
import { mock } from 'node:test';
import app from '../src/index.ts';
import { hash, randomSecret } from '../src/crypto.ts';
import { ORIGIN, ORG, type Env } from '../src/types.ts';
import { bindings } from './storage.ts';
const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
export const pem = privateKey.export({ type: 'pkcs1', format: 'pem' }).toString();
export const future = () => new Date(Date.now() + 3600000).toISOString();
type Override = (url: string, init?: RequestInit) => Response | undefined | Promise<Response | undefined>;
export function fixture(override: Override = () => undefined) {
  const env = {
    GITHUB_APP_ID: '42',
    GITHUB_CLIENT_ID: 'Iv1.test',
    GITHUB_CLIENT_SECRET: 'private-oauth-secret',
    GITHUB_APP_PRIVATE_KEY: pem,
  } as Env;
  const stores = bindings(env);
  const requests: string[] = [];
  const transport = mock.method(globalThis, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    requests.push(url);
    const custom = await override(url, init);
    if (custom) return custom;
    const pathname = new URL(url).pathname;
    if (pathname === '/login/oauth/access_token') return Response.json({ access_token: 'user-token-not-for-storage' });
    if (pathname === '/user') return Response.json({ id: 99, login: 'geepy-tea', type: 'User' });
    if (pathname === `/orgs/${ORG}/installation`)
      return Response.json({ id: 7, account: { login: ORG, type: 'Organization' } });
    if (pathname === '/app/installations/7/access_tokens')
      return Response.json({ token: 'app-installation-token', expires_at: future() });
    if (pathname === `/orgs/${ORG}/memberships/geepy-tea`)
      return Response.json({ state: 'active', organization: { login: ORG } });
    if (pathname === `/orgs/${ORG}/actions/runner-groups`)
      return Response.json({
        total_count: 1,
        runner_groups: [{ id: 1, name: 'Default', default: true, inherited: false, allows_public_repositories: false }],
      });
    if (pathname.endsWith('/registration-token'))
      return Response.json({ token: 'registration-token-secret', expires_at: future() });
    return Response.json({ message: 'Not found' }, { status: 404 });
  });
  const send = (path: string, init?: RequestInit) => app.fetch(new Request(`${ORIGIN}${path}`, init), env);
  return { env, stores, requests, transport, send };
}
export async function start(setup: ReturnType<typeof fixture>, tier: 'lite' | 'full' = 'full') {
  const secret = randomSecret();
  const response = await setup.send('/v1/enrollments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.1' },
    body: JSON.stringify({
      machineName: 'Fresh Mac',
      platform: 'osx',
      arch: 'arm64',
      clientSecretHash: await hash(secret),
      tier,
    }),
  });
  const enrollment = (await response.json()) as { id: string; authorizeUrl: string; expiresAt: string };
  return { ...enrollment, secret, response };
}
export async function login(setup: ReturnType<typeof fixture>, id: string) {
  const response = await setup.send(`/authorize/${id}`);
  const cookie = response.headers.get('Set-Cookie')!.split(';')[0];
  const csrf = (await response.text()).match(/name="csrf" value="([^"]+)"/)![1];
  const redirected = await setup.send(`/authorize/${id}`, {
    method: 'POST',
    headers: { Cookie: cookie, Origin: ORIGIN, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ csrf, consent: 'connect' }),
  });
  const authUrl = new URL(redirected.headers.get('Location')!);
  return { cookie, csrf, state: authUrl.searchParams.get('state')!, authUrl, redirected };
}
export const proof = (secret: string) => ({ Authorization: `Bearer ${secret}` });
