import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { release } from 'node:os';
import { join } from 'node:path';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { reopenCheckpoint, saveCheckpoint } from './paint-browser-cold-restart-steps.mjs';
import { verifyPaintFunctionalChecks } from './paint-browser-functional-checks.mjs';
import { createPaintAudit } from './paint-browser-quality-audit.mjs';
import { startLauncher } from './paint-windows-launcher.mjs';
import { switchNetwork } from './paint-windows-network.mjs';

// W02: the real launcher in the installed browsers of a Windows PC, with the network off.
const workspace = process.env.WBS_ROOT;
const directory = process.env.PAINT_WINDOWS_EVIDENCE;
assert.ok(workspace && directory, 'Set WBS_ROOT and PAINT_WINDOWS_EVIDENCE.');
const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const axe = require.resolve('axe-core/axe.min.js');
const channels = ['chrome', 'msedge'];
const evidence = { passed: false, windows: release(), browsers: {}, steps: [] };
const note = (step) => {
  evidence.steps.push(step);
  console.log('done: ' + step);
};

async function inBrowser(channel, url, exercise) {
  const context = await chromium.launchPersistentContext(join(directory, 'profile-' + channel), {
    channel,
    viewport: { width: 1280, height: 900 },
    locale: 'en-US',
  });
  try {
    evidence.browsers[channel] = context.browser()?.version() ?? channel;
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
    const result = await exercise(page);
    assert.deepEqual(errors, [], 'no uncaught errors in ' + channel);
    return result;
  } finally {
    await context.close();
  }
}

async function session(offline, exercise) {
  const launcher = await startLauncher(workspace, offline);
  try {
    assert.equal(launcher.marker.endsWith(':react' + (offline ? ':offline' : '')), true, launcher.marker);
    evidence.marker = launcher.marker;
    return await exercise(launcher);
  } finally {
    await launcher.stop();
  }
}

async function verifyEditor({ url, origin }) {
  const { available } = await (await fetch(`${origin}/paint/ai/status`)).json();
  assert.equal(available, false, 'private AI stays off without a network');
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const { page, errors } = await bootstrapPaintPage(browser, url);
    await verifyPaintFunctionalChecks({ browser, url, page, axe, audit: await createPaintAudit(page, axe) });
    assert.deepEqual(errors, [], 'no uncaught errors in the editor checks');
  } finally {
    await browser.close();
  }
}

await mkdir(directory, { recursive: true });
for (const channel of channels) await rm(join(directory, 'profile-' + channel), { recursive: true, force: true });
const saved = {};
const save = async (url, name) => {
  for (const channel of channels)
    saved[channel] = await inBrowser(channel, url, (page) => saveCheckpoint(page, url, `${name}.paint.json`));
};
try {
  await session(false, ({ url }) => save(url, 'windows-online'));
  note('online start, a layered project saved in Chrome and Edge');
  Object.assign(evidence, await switchNetwork(directory, false));
  for (const round of [1, 2]) {
    await session(true, async (launcher) => {
      for (const channel of channels)
        await inBrowser(channel, launcher.url, (page) => reopenCheckpoint(page, launcher.url, saved[channel]));
      note(`offline start ${round}, the project came back exact in Chrome and Edge`);
      if (round === 2) return;
      await verifyEditor(launcher);
      // The second start reopens a project that was saved without a network.
      await save(launcher.url, 'windows-offline');
    });
    if (round === 1) note('offline tools, layers, dialogs, repair, files and export');
  }
  evidence.passed = evidence.disconnected;
} finally {
  await switchNetwork(directory, true).catch((error) => console.error(error.message));
  await writeFile(join(directory, 'evidence.json'), JSON.stringify(evidence, null, 2) + '\n');
}
console.log(evidence.passed ? 'Windows acceptance passed.' : 'Checks passed with the network on. This is a dry run.');
