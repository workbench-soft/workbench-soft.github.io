import { randomUUID } from 'node:crypto';
import { execute, ghJson, repository } from './process.mjs';
export async function deploy() {
  const setupId = randomUUID();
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
  const deadline = Date.now() + 30 * 60000;
  let lastStatus = '';
  while (Date.now() < deadline) {
    const runs = await ghJson([
      'run',
      'list',
      '--repo',
      repository,
      '--workflow',
      'runner-enrollment.yml',
      '--event',
      'workflow_dispatch',
      '--limit',
      '100',
      '--json',
      'databaseId,displayTitle,status,conclusion',
    ]);
    const run = runs.find((item) => item.displayTitle.includes(setupId));
    if (run && run.status !== lastStatus) {
      console.log(`Deployment workflow: ${run.status}.`);
      lastStatus = run.status;
    }
    if (run?.status === 'completed') {
      if (run.conclusion !== 'success')
        throw new Error(
          `Deployment checks did not pass. Review https://github.com/${repository}/actions/runs/${run.databaseId}`,
        );
      // Other edge locations can retain their previous readiness result for 60 seconds.
      const healthDeadline = Date.now() + 120000;
      while (Date.now() < healthDeadline) {
        try {
          const response = await fetch('https://runners.workbench-soft.com/health', {
            signal: AbortSignal.timeout(10000),
          });
          if (response.ok && (await response.json()).ready === true) {
            console.log('Ready. Workbench Soft members can now use the Windows and macOS commands.');
            return;
          }
        } catch {
          /* Custom-domain and secret publication can still be propagating. */
        }
        await new Promise((resolve) => setTimeout(resolve, 5000));
      }
      throw new Error(
        'Deployment passed but enrollment is not ready. Check the App installation and private-only Default runner group.',
      );
    }
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  throw new Error(
    'Deployment is still pending. Credentials are saved. Check the Runner enrollment workflow before retrying.',
  );
}
