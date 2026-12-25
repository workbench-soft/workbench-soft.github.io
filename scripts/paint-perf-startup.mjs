import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { cpus, platform, release } from 'node:os';
import { join } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';
import { startupMisses, startupTransfers, summarizeStartup } from './paint-perf-startup-report.mjs';
import { sampleStartup } from './paint-perf-startup-sample.mjs';

assert.equal(process.env.PAINT_BROWSER_DIST, '1', 'run against the built editor');
const { chromium } = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'))('playwright');
const root = process.env.PAINT_BROWSER_ROOT || 'dist';
const count = Number(process.env.PAINT_STARTUP_SAMPLES ?? 20);
// PAINT_STARTUP_URL measures a published page over the network. It has no limits.
const published = process.env.PAINT_STARTUP_URL;
const local = published ? null : await startPaintServer();
const browser = await chromium.launch({ headless: true });
const print = (value) => console.log(JSON.stringify(value));
try {
  print({
    browser: browser.version(),
    os: platform() + ' ' + release(),
    cpu: cpus()[0]?.model,
    logicalCpus: cpus().length,
    page: published ?? root,
  });
  // The first page of a new browser process also pays for starting that process.
  const first = await sampleStartup(browser, published ?? local.url, 1);
  print({ firstPageOfProcess: first.timing });
  const misses = [];
  for (const slowdown of [1, 4]) {
    const samples = [];
    for (let index = 0; index < count; index++)
      samples.push(await sampleStartup(browser, published ?? local.url, slowdown));
    const summary = summarizeStartup(samples);
    print({ slowdown, ...summary });
    if (published) continue;
    const transfers = await startupTransfers(root, samples[0].files);
    print({ ...transfers });
    misses.push(...startupMisses(slowdown, summary, transfers));
  }
  assert.deepEqual(misses, [], 'startup stays within its budgets');
} finally {
  await browser.close();
  local?.server.close();
}
