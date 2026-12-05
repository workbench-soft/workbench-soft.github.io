import { appJwt, configured } from '../src/app-jwt.ts';
import { github, GitHubFailure } from '../src/github-api.ts';
import { privateDefaultGroup } from '../src/group.ts';
import { Failure } from '../src/http.ts';
import { installationToken } from '../src/installation.ts';

const defaults = { appJwt, github, installationToken, privateDefaultGroup, log: console.log };
const appSettings = 'https://github.com/organizations/workbench-soft/settings/apps';
const groupSettings = 'https://github.com/organizations/workbench-soft/settings/actions/runner-groups';

async function step(label, action, remedy, log) {
  try {
    const result = await action();
    log(`Preflight OK: ${label}.`);
    return result;
  } catch (error) {
    // Never log upstream bodies, identifiers, keys, tokens or arbitrary exception messages.
    const status = error instanceof GitHubFailure && Number.isInteger(error.status) ? ` (HTTP ${error.status})` : '';
    throw new Error(`Preflight failed: ${label}${status}. ${remedy}`);
  }
}

function matchingApp(app, env) {
  if (
    String(app?.id) !== env.GITHUB_APP_ID ||
    app.client_id !== env.GITHUB_CLIENT_ID ||
    app.owner?.login?.toLowerCase() !== 'workbench-soft' ||
    app.owner?.type !== 'Organization'
  )
    throw new Error('App identity mismatch');
}

function matchingInstallation(installation) {
  if (
    installation?.account?.login?.toLowerCase() !== 'workbench-soft' ||
    installation.account.type !== 'Organization' ||
    installation.suspended_at != null
  )
    throw new Error('Installation unavailable');
  const permissions = installation.permissions;
  if (
    !['read', 'write'].includes(permissions?.members) ||
    permissions?.organization_self_hosted_runners !== 'write'
  )
    throw new Error('Installation permissions missing');
}

export async function preflight(env, deps = defaults) {
  const { log } = deps;
  if (!configured(env))
    throw new Error('Preflight failed: credential format. Check the four RUNNER_GITHUB_* repository secrets.');
  const jwt = await step(
    'private key signing',
    () => deps.appJwt(env),
    'Check RUNNER_GITHUB_APP_PRIVATE_KEY; use a valid PEM for the existing App.',
    log,
  );
  await step(
    'App identity',
    async () => matchingApp(await deps.github('/app', jwt), env),
    `Check the App ID, client ID and private key all belong to the existing organization App at ${appSettings}.`,
    log,
  );
  await step(
    'organization installation and permissions',
    async () => matchingInstallation(await deps.github('/orgs/workbench-soft/installation', jwt)),
    `Install or approve Members read and Self-hosted runners write on the existing App at ${appSettings}.`,
    log,
  );
  const token = await step(
    'installation token',
    () => deps.installationToken(env),
    `Check the existing App installation and approved permissions at ${appSettings}.`,
    log,
  );
  await step(
    'private-only Default runner group',
    async () => {
      try {
        await deps.privateDefaultGroup(token);
      } catch (error) {
        if (error instanceof Failure) throw new Error('Group policy rejected');
        throw error;
      }
    },
    `Review the Default group at ${groupSettings}; public access must be disabled and the group must not be inherited.`,
    log,
  );
}
