import { execute, ghJson, repository } from './process.mjs';
import { registerApp } from './setup-browser.mjs';
import { installApp, resumeInstallation } from './setup-install.mjs';
import { deploy } from './setup-deploy.mjs';
import {
  enrollmentReady,
  existingApp,
  inspectApps,
  missingSecrets,
  nextStage,
  recoverSecrets,
} from './setup-state.mjs';

async function setup() {
  if (Number(process.versions.node.split('.')[0]) < 24)
    throw new Error('Owner setup requires Node.js 24 or newer and GitHub CLI.');
  const flags = process.argv.slice(2);
  if (
    flags.some((flag) => !['--create', '--resume'].includes(flag)) ||
    (flags.includes('--create') && flags.includes('--resume'))
  )
    throw new Error('Usage: node setup.mjs [--create | --resume]');
  try {
    await ghJson(['api', 'user']);
  } catch {
    await execute('gh', [
      'auth',
      'login',
      '--hostname',
      'github.com',
      '--git-protocol',
      'https',
      '--web',
      '--clipboard',
    ]);
  }
  const membership = await ghJson(['api', 'user/memberships/orgs/workbench-soft']);
  if (membership.state !== 'active' || membership.role !== 'admin')
    throw new Error('Run this one-time setup as a workbench-soft organization owner.');
  const repo = await ghJson(['repo', 'view', repository, '--json', 'viewerPermission']);
  if (repo.viewerPermission !== 'ADMIN')
    throw new Error('Administrator access to the website repository is required to save deployment secrets.');
  console.log('Checking existing enrollment and saved credentials...');
  if (await enrollmentReady()) {
    console.log('Ready. Enrollment is already active; nothing needs to be recreated or redeployed.');
    return;
  }
  const missing = await missingSecrets();
  const app = await existingApp();
  const stage = nextStage({
    ready: false,
    missing,
    app,
    create: flags.includes('--create'),
    resume: flags.includes('--resume'),
  });
  if (stage === 'inspect') return inspectApps();
  if (stage === 'recover') await recoverSecrets(missing, app);
  if (stage === 'create') {
    console.log(
      'Creating the organization App after owner confirmation. GitHub may ask for login, 2FA, and confirmation.',
    );
    const created = await registerApp();
    const values = {
      GITHUB_APP_ID: String(created.id),
      GITHUB_CLIENT_ID: created.client_id,
      GITHUB_CLIENT_SECRET: created.client_secret,
      GITHUB_APP_PRIVATE_KEY: created.pem,
    };
    for (const [name, value] of Object.entries(values)) {
      await execute('gh', ['secret', 'set', `RUNNER_${name}`, '--repo', repository], { input: value });
    }
    console.log('App credentials saved directly to repository Actions secrets; no local key file was created.');
    await installApp(created, values);
  } else {
    if ((await missingSecrets()).length)
      throw new Error('Some credentials are still missing. Rerun after completing the existing App setup.');
    console.log('All four credentials are saved. Resuming without creating another App.');
    await resumeInstallation(app);
  }
  await deploy();
}
setup().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Owner setup failed.');
  console.error('After correcting the issue, rerun setup without --create to resume safely.');
  process.exitCode = 1;
});
