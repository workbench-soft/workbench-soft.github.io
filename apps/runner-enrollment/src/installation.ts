import { appJwt } from './app-jwt.ts';
import { github } from './github-api.ts';
import { fail } from './http.ts';
import { ORG, type Env } from './types.ts';
interface Installation {
  id: number;
  account: { login: string; type: string };
}
interface Access {
  token: string;
  expires_at: string;
}
const tokens = new WeakMap<Env, { token: string; expires: number }>();
export async function installationToken(env: Env) {
  const saved = tokens.get(env);
  if (saved && saved.expires > Date.now() + 60000) return saved.token;
  const jwt = await appJwt(env);
  const installation = await github<Installation>(`/orgs/${ORG}/installation`, jwt);
  if (
    !Number.isSafeInteger(installation.id) ||
    installation.account?.login?.toLowerCase() !== ORG ||
    installation.account.type !== 'Organization'
  )
    fail(503, 'The Workbench GitHub App installation is unavailable.');
  const access = await github<Access>(`/app/installations/${installation.id}/access_tokens`, jwt, 'POST', {
    permissions: { members: 'read', organization_self_hosted_runners: 'write' },
  });
  const expires = Date.parse(access.expires_at);
  if (typeof access.token !== 'string' || !access.token || !Number.isFinite(expires) || expires <= Date.now() + 60000) {
    fail(503, 'The Workbench GitHub App installation is unavailable.');
  }
  tokens.set(env, { token: access.token, expires });
  return access.token;
}
