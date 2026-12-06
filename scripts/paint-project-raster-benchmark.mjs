import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { startProjectRasterBenchmarkServer } from './paint-project-raster-benchmark-server.mjs';
import { prepareProjectRasterBenchmark } from './paint-project-raster-benchmark-fixtures.mjs';
import { measureProjectRasterAdmission } from './paint-project-raster-benchmark-measure.mjs';
import { measureProjectRasterRecovery } from './paint-project-raster-benchmark-recovery.mjs';
import { measureProjectRasterReuse } from './paint-project-raster-benchmark-reuse.mjs';

if (!process.env.PAINT_BROWSER_TOOLS) throw Error('Set PAINT_BROWSER_TOOLS to the pinned Playwright installation.');
const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const baselineRef = process.argv[2] || '4d14b7e3b2ffe35b7d723935c1f47510c90267f3';
const sourceRef = process.argv[4];
const git = (...args) => execFileSync('git', args);
const baseline = git('show', baselineRef + ':public/paint/editor-engine.js');
const source = (path) => (sourceRef ? git('show', sourceRef + ':' + path) : readFile(path));
const current = await source('public/paint/editor-engine.js');
const helper = await source('public/paint/modules/project-raster-admission.js');
const paths = sourceRef
  ? git('ls-tree', '-r', '--name-only', sourceRef, 'public/paint/modules').toString().trim().split('\n')
  : (await readdir('public/paint/modules')).map((name) => 'public/paint/modules/' + name);
const measuredPaths = paths.filter((path) =>
  /\/(?:project-raster-|project-decode\.|project-layer-decoder\.|project-history-loader\.|raster-transform-storage\.)/.test(
    path,
  ),
);
const moduleSha256 = Object.fromEntries(
  await Promise.all(
    measuredPaths.map(async (path) => [
      path,
      createHash('sha256')
        .update(await source(path))
        .digest('hex'),
    ]),
  ),
);
const sizes = (bytes) => ({ bytes: bytes.length, gzipBytes: gzipSync(bytes).length });
const { server, url } = await startProjectRasterBenchmarkServer(sourceRef);
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
  const startupResources = await page.evaluate(() =>
    performance.getEntriesByType('resource').map((entry) => new URL(entry.name).pathname),
  );
  const fixtures = await prepareProjectRasterBenchmark(page);
  const report = {
    measuredAt: new Date().toISOString(),
    sourceCommit: git('rev-parse', sourceRef || 'HEAD')
      .toString()
      .trim(),
    helperSha256: createHash('sha256').update(helper).digest('hex'),
    engineSha256: createHash('sha256').update(current).digest('hex'),
    moduleSha256,
    usesWorkingTreeModules: !sourceRef,
    workingTreeDirty: !sourceRef && Boolean(git('status', '--porcelain').toString().trim()),
    startupResources,
    environment: {
      browser: browser.version(),
      node: process.version,
      cpu: cpus()[0]?.model,
      platform: process.platform,
    },
    fixtures,
    admission: await measureProjectRasterAdmission(page),
    sharedRecovery: await measureProjectRasterRecovery(page),
    cachedSurfaceReuse: await measureProjectRasterReuse(page),
    bundle: { baselineRef, baseline: sizes(baseline), current: sizes(current) },
    limits: [
      'Shared Linux host; no throttling. Nine samples per admission case; five complete history restores.',
      'Fixture PNG encoding and server startup are excluded. Genuine Canvas-generated PNGs and native image decoding are used.',
      'Timing distributions describe this machine; no physical-device or whole-process peak-memory claim.',
      'The 52 snapshots intentionally share two immutable Blob objects and pixel IDs to expose redundant admission work.',
      'Frame gaps come from a continuous requestAnimationFrame heartbeat; cached-surface reuse isolates admission without native decoding.',
    ],
  };
  const json = JSON.stringify(report, null, 2) + '\n';
  if (process.argv[3]) await writeFile(process.argv[3], json);
  console.log(json);
} finally {
  await browser.close();
  server.close();
}
