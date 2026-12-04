import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { startupAssets, summarizeStartupAsset } from './paint-browser-startup-assets.mjs';
import { startupServer } from './paint-browser-startup-server.mjs';
import { measureStartup } from './paint-browser-startup-sample.mjs';
import { startupEnvironment, summarizeStartup } from './paint-browser-startup-report.mjs';

// Provide PAINT_BROWSER_TOOLS and PAINT_STARTUP_BASELINE (the original engine file).
// PAINT_STARTUP_SAMPLES defaults to 15 per variant; PAINT_STARTUP_OUTPUT saves full JSON.
// PAINT_STARTUP_SNAPSHOT reuses a previously frozen directory without touching the source tree.
// This measures cold browser-context startup over local HTTP/1.1, not production CDN latency.
const root = fileURLToPath(new URL('../', import.meta.url));
const variants = (process.env.PAINT_STARTUP_VARIANTS || 'baseline,current').split(',');
const count = Number(process.env.PAINT_STARTUP_SAMPLES || 15);
assert.ok(Number.isSafeInteger(count) && count > 0 && count <= 100);
assert.ok(variants.length > 0 && variants.every((variant) => ['baseline', 'current'].includes(variant)));
const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const baseline = process.env.PAINT_STARTUP_BASELINE;
assert.ok(baseline || process.env.PAINT_STARTUP_SNAPSHOT, 'Provide a baseline engine or existing frozen snapshot.');
const frozen = await startupAssets(root, baseline && resolve(baseline), process.env.PAINT_STARTUP_SNAPSHOT);
const server = await startupServer(frozen);
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const environment = await startupEnvironment(browser, require('playwright/package.json').version);
  const samples = [];
  for (let index = 0; index < count; index++) {
    const order = index % 2 ? [...variants].reverse() : variants;
    for (const variant of order) {
      const sample = await measureStartup(browser, server, frozen, variant);
      samples.push({ index, ...sample });
      console.error(
        `${variant} ${index + 1}/${count}: ${sample.readyMs.toFixed(1)} ms, ${sample.requests} JS requests`,
      );
    }
  }
  const report = {
    schema: 1,
    snapshot: frozen.snapshot,
    environment,
    shell: summarizeStartupAsset(frozen.assets.get('/paint/')),
    engines: Object.fromEntries(
      Object.entries(frozen.engines).map(([name, asset]) => [name, summarizeStartupAsset(asset)]),
    ),
    summary: summarizeStartup(samples),
    samples,
  };
  if (process.env.PAINT_STARTUP_OUTPUT)
    await writeFile(resolve(process.env.PAINT_STARTUP_OUTPUT), JSON.stringify(report, null, 2) + '\n');
  console.log(
    JSON.stringify(
      { environment, engines: report.engines, summary: report.summary, snapshot: report.snapshot },
      null,
      2,
    ),
  );
} finally {
  await browser?.close();
  await server.close();
}
