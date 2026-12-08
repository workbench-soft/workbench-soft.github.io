import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deploymentBindings, prepareProfileSecret, verifyProfileDeployment } from './kinetic-profile-deploy-policy.ts';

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
  const secret = prepareProfileSecret(await settings());
  const directory = secret ? mkdtempSync(join(tmpdir(), 'kinetic-profile-')) : undefined;
  try {
    const args = ['exec', 'wrangler', 'deploy'];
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
  verifyProfileDeployment(await settings());
  console.info(
    'KINETIC_PROFILE_DEPLOYMENT',
    JSON.stringify({ secretPresent: true, rateBindingsPresent: true, secretProvisioned: !!secret }),
  );
}

try {
  await deploy();
} catch {
  // Do not log API responses, generated secret values or exceptions from tools.
  console.error('Games deployment or profile binding verification failed.');
  process.exitCode = 1;
}
