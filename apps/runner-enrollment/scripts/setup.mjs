import { execute, ghJson, repository } from './process.mjs';
import { registerApp } from './setup-browser.mjs';
import { installApp } from './setup-install.mjs';
import { deploy } from './setup-deploy.mjs';
async function setup() {
  if (Number(process.versions.node.split('.')[0]) < 24)
    throw new Error('Owner setup requires Node.js 24 or newer and GitHub CLI.');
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
  if (process.argv.includes('--resume')) {
    await deploy();
    return;
  }
  console.log('Creating the organization App. GitHub may ask for login, 2FA, and confirmation.');
  const app = await registerApp();
  const values = {
    GITHUB_APP_ID: String(app.id),
    GITHUB_CLIENT_ID: app.client_id,
    GITHUB_CLIENT_SECRET: app.client_secret,
    GITHUB_APP_PRIVATE_KEY: app.pem,
  };
  // Preserve credentials in GitHub Secrets before waiting for the browser installation.
  for (const [name, value] of Object.entries(values)) {
    await execute('gh', ['secret', 'set', `RUNNER_${name}`, '--repo', repository], { input: value });
  }
  console.log('App credentials saved directly to repository Actions secrets; no local key file was created.');
  await installApp(app, values);
  await deploy();
}
setup().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Owner setup failed.');
  process.exitCode = 1;
});
