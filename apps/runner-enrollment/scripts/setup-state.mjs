import { execute, ghJson, openBrowser, repository } from './process.mjs';

export const appSlug = 'workbench-soft-runner-enrollment';
export const appSettings = 'https://github.com/organizations/workbench-soft/settings/apps';
export const secretNames = [
  'RUNNER_GITHUB_APP_ID',
  'RUNNER_GITHUB_CLIENT_ID',
  'RUNNER_GITHUB_CLIENT_SECRET',
  'RUNNER_GITHUB_APP_PRIVATE_KEY',
];

export async function enrollmentReady(request = fetch) {
  try {
    const response = await request('https://runners.workbench-soft.com/health', {
      signal: AbortSignal.timeout(10000),
      redirect: 'error',
    });
    return response.ok && (await response.json())?.ready === true;
  } catch {
    return false;
  }
}

export async function missingSecrets(query = ghJson) {
  const records = await query(['secret', 'list', '--repo', repository, '--json', 'name']);
  if (!Array.isArray(records) || records.some((record) => typeof record?.name !== 'string'))
    throw new Error('Could not verify existing Actions secrets. No App was created.');
  const names = new Set(records.map((record) => record.name));
  return secretNames.filter((name) => !names.has(name));
}

export async function existingApp(query = ghJson) {
  let app;
  try {
    app = await query(['api', `apps/${appSlug}`]);
  } catch {
    // Private, uninstalled Apps can be invisible to the API. Never infer absence.
    return null;
  }
  if (
    app?.slug !== appSlug ||
    app.owner?.login?.toLowerCase() !== 'workbench-soft' ||
    app.owner.type !== 'Organization' ||
    !Number.isSafeInteger(app.id) ||
    app.id <= 0 ||
    !/^[A-Za-z0-9_.-]+$/.test(app.client_id ?? '')
  )
    throw new Error('Unexpected App identity. Check organization App settings; nothing was changed.');
  return app;
}

export function nextStage({ ready, missing, app, create, resume }) {
  if (ready) return 'ready';
  if (missing.length === 0) return 'deploy';
  if (app || missing.length < secretNames.length || resume) return 'recover';
  return create ? 'create' : 'inspect';
}

export async function recoverSecrets(missing, app, actions = { execute, openBrowser }) {
  const publicValues = {
    RUNNER_GITHUB_APP_ID: app && String(app.id),
    RUNNER_GITHUB_CLIENT_ID: app?.client_id,
  };
  for (const name of missing) {
    if (publicValues[name]) {
      await actions.execute('gh', ['secret', 'set', name, '--repo', repository], { input: publicValues[name] });
      console.log(`Saved missing ${name} from the existing App.`);
    }
  }
  const remaining = missing.filter((name) => !publicValues[name]);
  if (!remaining.length) return;
  const url = app ? `${appSettings}/${app.slug}` : appSettings;
  console.log(`Reuse the existing App at ${url}. GitHub cannot reveal old private keys or client secrets.`);
  console.log('Generate only missing credentials if necessary, and save them in repository Actions secrets:');
  for (const name of remaining) console.log(`  ${name}`);
  console.log(`https://github.com/${repository}/settings/secrets/actions`);
  await actions.openBrowser(url).catch(() => undefined);
  throw new Error(
    'Complete the missing credentials, then run the same setup command. Existing secrets were preserved.',
  );
}

export async function inspectApps(open = openBrowser) {
  console.log(`Check ${appSettings} for Workbench Soft Runner Enrollment.`);
  await open(appSettings).catch(() => undefined);
  throw new Error(
    'If the App exists, rerun with --resume to recover credentials. Only if no App exists, use --create.',
  );
}
