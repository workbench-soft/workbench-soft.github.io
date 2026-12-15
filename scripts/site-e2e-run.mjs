import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const suites = {
  discovery: 'scripts/apps-browser-check.mjs',
  runners: 'scripts/runner-browser-check.mjs',
};

function runCommand(command, args, env = process.env) {
  const result = spawnSync(command, args, { stdio: 'inherit', env });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} ${args.join(' ')} failed (${result.status ?? result.signal})`);
}

export function runSiteE2E(args, run = runCommand) {
  const mode = args[0] ?? 'all';
  if (args.length > 1 || (mode !== 'all' && !Object.hasOwn(suites, mode))) {
    throw new Error('Choose all, discovery or runners.');
  }
  const selected = mode === 'all' ? Object.keys(suites) : [mode];
  run('mise', ['run', 'build']);
  const tools = mkdtempSync(join(tmpdir(), 'wbs-site-e2e-'));
  const env = {
    ...process.env,
    UX_BROWSER_TOOLS: tools,
    RUNNER_BROWSER_TOOLS: tools,
    RUNNER_SCREENSHOTS: process.env.RUNNER_SCREENSHOTS ?? resolve('artifacts/runner-screenshots'),
    PLAYWRIGHT_BROWSERS_PATH: join(tools, 'browsers'),
  };
  try {
    run(
      'mise',
      [
        'x',
        '--',
        'npm',
        'install',
        '--prefix',
        tools,
        '--no-audit',
        '--no-fund',
        '--ignore-scripts',
        'playwright@1.51.1',
        'axe-core@4.10.3',
      ],
      env,
    );
    run(
      process.execPath,
      [
        join(tools, 'node_modules/playwright/cli.js'),
        'install',
        ...(mode === 'runners' ? ['--only-shell'] : []),
        'chromium',
      ],
      env,
    );
    for (const suite of selected) run(process.execPath, [suites[suite]], env);
  } finally {
    rmSync(tools, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  }
}
