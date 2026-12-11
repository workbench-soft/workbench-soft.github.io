import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  assertProfileDeploymentTransition,
  deploymentBindings,
  prepareProfileSecret,
  profileConfigState,
  profileDeploymentState,
  profileDeploymentArgs,
  verifyProfileDeployment,
} from './kinetic-profile-deploy-policy.ts';
import { verifyLiveProfileActivation } from './kinetic-profile-live-activation.ts';
import { waitForCustomAcceptance, waitForProfileAcceptance } from './kinetic-profile-activation-gate.ts';
import {
  publicationDeploymentArgs,
  publicationDeploymentPlan,
  publicationDeploymentState,
} from './kinetic-publication-deploy-policy.ts';
import { verifyDeployedPublication } from './kinetic-release-publication-activation.ts';
import { planCommunityRollout } from './kinetic-community-rollout.ts';

async function settings() {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!account || !/^[a-f0-9]{32}$/i.test(account) || !token) throw Error('Deployment credentials unavailable');
  const url = 'https://api.cloudflare.com/client/v4/accounts/' + account + '/workers/scripts/workbench-games/settings';
  const response = await fetch(url, {
    headers: { Authorization: 'Bearer ' + token },
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error('Worker settings request failed');
  return deploymentBindings(await response.json());
}

async function deploy() {
  const previous = await settings();
  const before = profileDeploymentState(previous);
  const local = readFileSync('wrangler.jsonc', 'utf8');
  const reviewed = readFileSync('kinetic-profile-production.json', 'utf8');
  if (profileConfigState(local) !== 'disabled') throw Error('Local profile defaults must remain disabled');
  const target = profileConfigState(reviewed);
  const publication = publicationDeploymentPlan(previous, local, reviewed, target);
  const community = await planCommunityRollout(previous, local, reviewed, target, publication.target);
  if (publication.activating) await waitForCustomAcceptance(process.env.GITHUB_SHA, process.env.GITHUB_TOKEN);
  assertProfileDeploymentTransition(before, target);
  if (target === 'enabled') verifyProfileDeployment(previous);
  if (before === 'disabled' && target === 'enabled') {
    await waitForProfileAcceptance(process.env.GITHUB_SHA, process.env.GITHUB_TOKEN);
    const audit = spawnSync('node', ['scripts/kinetic-profile-inventory-run.ts'], { stdio: 'inherit' });
    if (audit.status !== 0) throw Error('Pre-activation historical inventory failed');
  }
  const secret = prepareProfileSecret(previous);
  const directory = secret ? mkdtempSync(join(tmpdir(), 'kinetic-profile-')) : undefined;
  try {
    const args = ['exec', 'wrangler', 'deploy', ...profileDeploymentArgs(target)];
    args.push(...publicationDeploymentArgs(publication.target, community.target), ...community.args);
    if (directory && secret) {
      const file = join(directory, 'secrets.json');
      writeFileSync(file, JSON.stringify(secret), { mode: 0o600, flag: 'wx' });
      args.push('--secrets-file', file);
    }
    // Wrangler receives only the private file path, not the value in argv.
    const result = spawnSync('pnpm', args, { stdio: 'inherit' });
    if (result.status !== 0) throw Error('Games deployment failed');
  } finally {
    if (directory) rmSync(directory, { recursive: true, force: true });
  }
  console.info('Checking deployed Games bindings');
  const deployed = await settings();
  verifyProfileDeployment(deployed, ['ROOM_CREATE_LIMIT']);
  const after = profileDeploymentState(deployed);
  if (after !== target) throw Error('Deployed profile flags differ from checked-in configuration');
  if (publicationDeploymentState(deployed) !== publication.target) throw Error('Deployed publication flags differ');
  console.info('Checking deployed Kinetic release and publication boundary');
  await verifyDeployedPublication(publication, process.env.GITHUB_SHA);
  await community.verify(deployed);
  console.info(
    'KINETIC_PROFILE_DEPLOYMENT',
    JSON.stringify({
      secretPresent: true,
      rateBindingsPresent: true,
      secretProvisioned: !!secret,
      profileState: after,
    }),
  );
  if ((before === 'disabled' && after === 'enabled') || process.env.KINETIC_VERIFY_PROFILE_ACTIVATION === 'true') {
    if (after !== 'enabled') throw Error('Profile activation smoke requires enabled deletion');
    await verifyLiveProfileActivation(process.env.GITHUB_SHA);
  }
}
try {
  await deploy();
} catch {
  // Do not log API responses, generated secret values or exceptions from tools.
  console.error('Games deployment or profile binding verification failed.');
  process.exitCode = 1;
}
