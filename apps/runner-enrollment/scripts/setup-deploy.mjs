import { randomUUID } from 'node:crypto';
import { execute, ghJson, repository } from './process.mjs';
import { appSettings, enrollmentReady } from './setup-state.mjs';

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const titlePrefix = 'Runner enrollment · ';
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

export function activeSetup(runs) {
  if (!Array.isArray(runs)) throw new Error('Could not verify existing deployment runs.');
  return runs.find(
    (run) =>
      typeof run.displayTitle === 'string' &&
      run.displayTitle.startsWith(titlePrefix) &&
      uuid.test(run.displayTitle.slice(titlePrefix.length)) &&
      typeof run.status === 'string' &&
      run.status !== 'completed',
  );
}

function listRuns() {
  return ghJson([
    'run',
    'list',
    '--repo',
    repository,
    '--workflow',
    'runner-enrollment.yml',
    '--branch',
    'main',
    '--event',
    'workflow_dispatch',
    '--limit',
    '100',
    '--json',
    'databaseId,displayTitle,status,conclusion',
  ]);
}

async function waitForReady() {
  const deadline = Date.now() + 120000;
  while (Date.now() < deadline) {
    if (await enrollmentReady()) {
      console.log('Ready. Workbench Soft members can now use the Windows and macOS commands.');
      return;
    }
    await pause(5000);
  }
  throw new Error(
    `Deployment passed but enrollment is not ready. Check the existing App at ${appSettings} and the private-only Default runner group.`,
  );
}

export async function deploy() {
  if (await enrollmentReady()) {
    console.log('Ready. The production enrollment service is already active.');
    return;
  }
  const existing = activeSetup(await listRuns());
  const setupId = existing ? existing.displayTitle.slice(titlePrefix.length) : randomUUID();
  if (existing) console.log(`Resuming deployment run ${existing.databaseId}.`);
  else {
    await execute('gh', [
      'workflow',
      'run',
      'runner-enrollment.yml',
      '--repo',
      repository,
      '--ref',
      'main',
      '-f',
      `setup_id=${setupId}`,
    ]);
    console.log('Deployment started. Waiting for its checks and production publication.');
  }
  const deadline = Date.now() + 30 * 60000;
  let lastStatus = '';
  while (Date.now() < deadline) {
    const runs = await listRuns();
    const run = runs.find((item) => item.displayTitle === titlePrefix + setupId);
    if (run && run.status !== lastStatus) {
      console.log(`Deployment workflow: ${run.status}.`);
      lastStatus = run.status;
    }
    if (run?.status === 'completed') {
      if (run.conclusion !== 'success')
        throw new Error(
          `Deployment checks did not pass. Review https://github.com/${repository}/actions/runs/${run.databaseId} and the existing App at ${appSettings}.`,
        );
      await waitForReady();
      return;
    }
    await pause(5000);
  }
  throw new Error('Deployment is still pending. Credentials are saved. Rerun setup to resume the same deployment.');
}
