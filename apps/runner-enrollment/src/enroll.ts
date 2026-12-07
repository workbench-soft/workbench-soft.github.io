import { github } from './github-api.ts';
import { privateDefaultGroup } from './group.ts';
import { fail } from './http.ts';
import { installationToken } from './installation.ts';
import { limit } from './limiter.ts';
import { activeMember, identity } from './membership.ts';
import { ORG, type Env, type Session } from './types.ts';
export async function enroll(env: Env, session: Session, userToken: string) {
  const user = await identity(userToken);
  const token = await installationToken(env);
  await activeMember(token, user.login);
  await limit(env, `member:${user.id}`, 5);
  await privateDefaultGroup(token);
  const credential = await github<{ token: string; expires_at: string }>(
    `/orgs/${ORG}/actions/runners/registration-token`,
    token,
    'POST',
  );
  if (
    typeof credential.token !== 'string' ||
    !credential.token ||
    !Number.isFinite(Date.parse(credential.expires_at)) ||
    Date.parse(credential.expires_at) <= Date.now() + 60000
  )
    fail(503, 'GitHub returned an expired enrollment credential.');
  const machine = session.machineName.replace(/[^A-Za-z0-9_.-]/g, '-').replace(/^-+|-+$/g, '') || 'computer';
  const suffix = `-${user.login}-${session.id.slice(0, 8)}`;
  return {
    login: user.login,
    runnerName: `${machine.slice(0, 64 - suffix.length)}${suffix}`,
    credential: { token: credential.token, expiresAt: credential.expires_at },
  };
}
