import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { verifyProductionRelease } from './kinetic-production-release.ts';
import { tutorialSmoke } from './kinetic-tutorial-smoke.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

requireLiveRunner();

// Shared acceptance opens fresh contexts and disposable workshops only.
const origin = 'https://games.workbench-soft.com';
const sourceSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
assert.match(sourceSha, /^[a-f0-9]{40}$/);
if (process.env.KINETIC_RELEASE_SHA) assert.equal(sourceSha, process.env.KINETIC_RELEASE_SHA);
await verifyProductionRelease(sourceSha);
const started = performance.now();
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  await tutorialSmoke(browser, origin);
  await verifyProductionRelease(sourceSha);
  const evidence = {
    check: 'kinetic-w11-production',
    sourceSha,
    origin,
    checkedAt: new Date().toISOString(),
    durationMs: Math.round(performance.now() - started),
    passed: [
      'eleven tasks through real editor controls and authoritative state',
      'isolated practice workshop and exact preservation of the original design',
      'startup failure, cancellation and a single pending request',
      'stopped tutorial resume within and across workshops',
      'explicit skipping, progress reload and recovery from missing task prerequisites',
      'local quota fallback and no navigation when both progress stores fail',
      'keyboard focus, reduced motion, forced colours and responsive WCAG checks',
      'exact deployed source identity before and after acceptance',
    ],
    devices: ['Chromium desktop', 'Chromium mobile browser emulation'],
  };
  const directory = process.env.KINETIC_SCREENSHOT_DIR ?? tmpdir();
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, 'w11-production.json'), JSON.stringify(evidence, null, 2) + '\n');
  console.log(JSON.stringify(evidence, null, 2));
} finally {
  await browser.close();
}
