import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const cli = join(dirname(require.resolve('@workbench-soft/accessibility-checks')), 'cli.js');
let failed = false;
for (const directory of ['src', 'scripts']) {
  const result = spawnSync(process.execPath, [cli, 'check', 'dom', directory], {
    stdio: 'inherit',
    timeout: 180_000,
  });
  if (result.error || result.signal) {
    console.error(`Accessibility discovery did not complete for ${directory}:`, result.error ?? result.signal);
    failed = true;
  } else if (result.status !== 0) failed = true;
}
process.exitCode = failed ? 1 : 0;
