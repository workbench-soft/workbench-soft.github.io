import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { runSiteE2E } from './site-e2e-run.mjs';
import { startRunnerSite } from './runner-browser-server.mjs';

for (const [args, scenarios] of [
  [[], ['scripts/apps-browser-check.mjs', 'scripts/runner-browser-check.mjs']],
  [['discovery'], ['scripts/apps-browser-check.mjs']],
  [['runners'], ['scripts/runner-browser-check.mjs']],
]) {
  test(`site E2E ${args[0] ?? 'default'} builds once and selects the requested suites`, () => {
    const calls = [];
    runSiteE2E(args, (command, params, env) => calls.push({ command, params, env }));
    assert.deepEqual(calls[0].params, ['run', 'build']);
    assert.equal(calls[0].command, 'mise');
    const tools = calls[1].env.UX_BROWSER_TOOLS;
    assert.deepEqual(calls[1].params, [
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
    ]);
    assert.equal(calls[2].params.includes('--only-shell'), args[0] === 'runners');
    assert.equal(calls[2].params.at(-1), 'chromium');
    assert.deepEqual(
      calls.slice(3).map(({ params }) => params[0]),
      scenarios,
    );
    for (const call of calls.slice(2)) {
      assert.equal(call.command, process.execPath);
      assert.equal(call.env.RUNNER_BROWSER_TOOLS, tools);
      assert.equal(call.env.PLAYWRIGHT_BROWSERS_PATH, join(tools, 'browsers'));
    }
    assert.equal(existsSync(tools), false);
  });
}

test('invalid selectors start no processes', () => {
  for (const args of [['invalid'], ['constructor'], ['all', 'runners']]) {
    assert.throws(() => runSiteE2E(args, () => assert.fail('Unexpected process')), /Choose all/);
  }
});

test('a failed browser suite propagates and removes temporary tools', () => {
  let tools;
  const calls = [];
  assert.throws(
    () =>
      runSiteE2E([], (_command, args, env) => {
        calls.push(args[0]);
        if (env?.UX_BROWSER_TOOLS) tools = env.UX_BROWSER_TOOLS;
        if (args[0] === 'scripts/apps-browser-check.mjs') throw new Error('browser failed');
      }),
    /browser failed/,
  );
  assert.equal(existsSync(tools), false);
  assert.equal(calls.includes('scripts/runner-browser-check.mjs'), false);
});

test('the shared loopback server delivers built files and returns 404 for missing paths', async () => {
  const root = await mkdtemp(join(tmpdir(), 'wbs-site-fixture-'));
  let server;
  try {
    await mkdir(join(root, 'runners'));
    await writeFile(join(root, 'runners', 'index.html'), '<h1>Runner fixture</h1>');
    await writeFile(join(root, 'main.js'), 'export const ready = true;');
    const site = await startRunnerSite(root);
    server = site.server;
    const page = await fetch(`${site.origin}/runners/`);
    assert.equal(page.status, 200);
    assert.equal(page.headers.get('content-type'), 'text/html');
    assert.equal(await page.text(), '<h1>Runner fixture</h1>');
    const script = await fetch(`${site.origin}/main.js`);
    assert.equal(script.status, 200);
    assert.equal(script.headers.get('content-type'), 'text/javascript');
    assert.equal(await script.text(), 'export const ready = true;');
    const missing = await fetch(`${site.origin}/missing/`);
    assert.equal(missing.status, 404);
    assert.equal(await missing.text(), '');
  } finally {
    if (server) await new Promise((done) => server.close(done));
    await rm(root, { recursive: true, force: true });
  }
});
