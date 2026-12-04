import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./cli.js', import.meta.resolve('@workbench-soft/accessibility-checks/codemod')));
for (const [mode, directory] of [
  ['dom', 'src'],
  ['browser', 'a11y/paint'],
]) {
  const result = spawnSync(process.execPath, [cli, 'check', mode, directory], {
    stdio: 'inherit',
    timeout: 180_000,
  });
  if (result.error)
    throw new Error('Accessibility discovery did not complete for ' + directory, { cause: result.error });
  if (result.signal || result.status !== 0) process.exit(result.status || 1);
}
