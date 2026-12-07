import { clientProofHash } from './browser-proof.ts';
import { github } from './github-api.ts';
import { groupContains, privateDefaultGroup } from './group.ts';
import { fail, json, objectBody } from './http.ts';
import { installationToken } from './installation.ts';
import { activeMember } from './membership.ts';
import { nativeLabels, customFullLabels } from './promotion-labels.ts';
import { ORG, type Env, type Promotion, type Storage } from './types.ts';
interface Runner {
  id: number;
  name: string;
  status: string;
  busy: boolean;
  labels: { name: string }[];
}
export async function promote(request: Request, env: Env, storage: Storage) {
  const record = await storage.get<Promotion>('promotion');
  if (!record) fail(404, 'No Lite runner upgrade is available.');
  await clientProofHash(request, record.clientSecretHash);
  const body = await objectBody(request);
  if (
    Object.keys(body).sort().join(',') !== 'phase,runnerId,runnerName' ||
    !['prepare', 'complete'].includes(String(body.phase)) ||
    body.runnerId !== record.runnerId ||
    body.runnerName !== record.runnerName
  )
    fail(403, 'This computer does not match the original Lite runner.');
  const token = await installationToken(env);
  await activeMember(token, record.login);
  const group = await privateDefaultGroup(token);
  const runner = await github<Runner>(`/orgs/${ORG}/actions/runners/${record.runnerId}`, token);
  if (
    runner.id !== record.runnerId ||
    runner.name !== record.runnerName ||
    !(await groupContains(token, group, runner.id))
  )
    fail(403, 'Runner registration changed.');
  const names = (runner.labels ?? []).map((label) => label.name);
  const expectedNative = nativeLabels(record);
  const missingNative = expectedNative.some((name) => !names.some((item) => item.toLowerCase() === name.toLowerCase()));
  if (missingNative) fail(409, 'Legacy Lite runner is missing native labels. Re-enroll with the current installer.');
  const full = customFullLabels(record);
  if (record.stage === 'full') return json({ status: 'full' });
  if (body.phase === 'prepare') {
    if (record.stage === 'lite') {
      if (!names.includes('lite') && !names.includes('upgrading'))
        fail(409, 'Runner labels have changed; owner recovery is required.');
      if (names.includes('lite')) {
        await github(`/orgs/${ORG}/actions/runners/${runner.id}/labels`, token, 'PUT', {
          labels: ['upgrading'],
        });
      }
      record.stage = 'upgrading';
      await storage.put('promotion', record);
      return json({ status: 'busy' }, 202);
    }
    return json(
      { status: runner.busy || runner.status !== 'online' ? 'busy' : 'ready' },
      runner.busy || runner.status !== 'online' ? 202 : 200,
    );
  }
  if (record.stage !== 'upgrading') fail(409, 'Prepare the runner before enabling full CI.');
  if (runner.busy || runner.status !== 'online') return json({ status: 'busy' }, 202);
  const updated = await github<{ labels: { name: string }[] }>(
    `/orgs/${ORG}/actions/runners/${runner.id}/labels`,
    token,
    'PUT',
    { labels: full },
  );
  if (
    ![...expectedNative, ...full].every((label) =>
      updated.labels?.some((entry) => entry.name.toLowerCase() === label.toLowerCase()),
    ) ||
    updated.labels.some((entry) => entry.name === 'lite' || entry.name === 'upgrading')
  )
    fail(503, 'GitHub did not apply the full runner labels.');
  record.stage = 'full';
  await storage.put('promotion', record);
  return json({ status: 'full' });
}
