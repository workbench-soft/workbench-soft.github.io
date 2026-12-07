import { clientProof } from './browser-proof.ts';
import { github, GitHubFailure } from './github-api.ts';
import { groupContains, privateDefaultGroup } from './group.ts';
import { fail, json } from './http.ts';
import { installationToken } from './installation.ts';
import { activeMember } from './membership.ts';
import { completion } from './schema.ts';
import { ORG, type Env, type Session, type Storage } from './types.ts';
interface Runner {
  id: number;
  name: string;
  status: string;
}
export async function complete(request: Request, env: Env, session: Session, storage: Storage) {
  await clientProof(request, session);
  if (session.stage !== 'consumed' && session.stage !== 'online')
    fail(409, 'Wait for enrollment before confirming this runner.');
  const body = await completion(request);
  if (body.runnerName !== session.runnerName || (session.runnerId && body.runnerId !== session.runnerId)) {
    fail(403, 'This runner does not match the approved computer.');
  }
  if (session.stage === 'online') return json({ status: 'online' });
  if (session.checkedAt && Date.now() - session.checkedAt < 3000) return json({ status: 'pending' }, 202);
  session.checkedAt = Date.now();
  await storage.put('session', session);
  const token = await installationToken(env);
  await activeMember(token, session.login!);
  const groupId = await privateDefaultGroup(token);
  let runner: Runner;
  try {
    runner = await github<Runner>(`/orgs/${ORG}/actions/runners/${body.runnerId}`, token);
  } catch (error) {
    if (error instanceof GitHubFailure && error.status === 404) return json({ status: 'pending' }, 202);
    throw error;
  }
  if (runner.id !== body.runnerId || runner.name !== session.runnerName)
    fail(403, 'GitHub returned a different runner.');
  if (runner.status !== 'online' || !(await groupContains(token, groupId, runner.id)))
    return json({ status: 'pending' }, 202);
  if (session.tier === 'lite') {
    await storage.put('promotion', {
      clientSecretHash: session.clientSecretHash,
      runnerId: runner.id,
      runnerName: runner.name,
      login: session.login!,
      platform: session.platform,
      arch: session.arch,
      stage: 'lite',
    });
  }
  session.stage = 'online';
  session.runnerId = runner.id;
  await storage.put('session', session);
  return json({ status: 'online' });
}
