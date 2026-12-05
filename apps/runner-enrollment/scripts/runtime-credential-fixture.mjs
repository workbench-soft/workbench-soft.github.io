import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const future = () => new Date(Date.now() + 3600000).toISOString();
const redirect = () => new Response(null, { status: 302, headers: { Location: 'https://invalid.example/' } });

export function credentialedWorker() {
  const state = { rejectGroup: false, redirectOAuth: false, requests: [] };
  function outbound(request) {
    const url = new URL(request.url);
    state.requests.push(url.href);
    if (url.hostname === 'github.com' && url.pathname === '/login/oauth/access_token') {
      if (state.redirectOAuth) return redirect();
      return Response.json({ access_token: 'synthetic-user' });
    }
    assert.equal(url.hostname, 'api.github.com', 'credentials must never follow an upstream redirect');
    const path = url.pathname;
    if (path === '/orgs/workbench-soft/installation')
      return Response.json({ id: 7, account: { login: 'workbench-soft', type: 'Organization' } });
    if (path === '/app/installations/7/access_tokens')
      return Response.json({ token: 'synthetic-installation', expires_at: future() });
    if (path === '/orgs/workbench-soft/actions/runner-groups') {
      if (state.rejectGroup) return redirect();
      return Response.json({
        runner_groups: [{ id: 1, name: 'Default', default: true, inherited: false, allows_public_repositories: false }],
      });
    }
    if (path === '/user') return Response.json({ id: 9, login: 'runtime-member', type: 'User' });
    if (path === '/orgs/workbench-soft/memberships/runtime-member')
      return Response.json({ state: 'active', organization: { login: 'workbench-soft' } });
    if (path.endsWith('/registration-token'))
      return Response.json({ token: 'synthetic-registration', expires_at: future() });
    return new Response(null, { status: 404 });
  }
  const worker = new Miniflare(
    convertV4MiniflareOptions({
      modules: true,
      scriptPath: fileURLToPath(new URL('../dist/index.js', import.meta.url)),
      compatibilityDate: '2026-11-21',
      cf: false,
      host: '127.0.0.1',
      port: 0,
      bindings: {
        GITHUB_APP_ID: '42',
        GITHUB_CLIENT_ID: 'synthetic-client',
        GITHUB_CLIENT_SECRET: 'synthetic-secret',
        GITHUB_APP_PRIVATE_KEY: privateKey.export({ type: 'pkcs1', format: 'pem' }).toString(),
      },
      durableObjects: {
        SESSIONS: { className: 'EnrollmentSession', useSQLite: true },
        LIMITS: { className: 'EnrollmentLimiter', useSQLite: true },
      },
      outboundService: outbound,
    }),
  );
  return { worker, state };
}
