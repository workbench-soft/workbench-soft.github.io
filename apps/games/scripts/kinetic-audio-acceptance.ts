import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { Browser } from 'playwright';
import { audioBrowser, validateAudioOrigin } from './kinetic-audio-browser.ts';
import { audioSmoke } from './kinetic-audio-smoke.ts';
import { audioAccessibility } from './kinetic-audio-accessibility.ts';
import { audioFailures } from './kinetic-audio-failures.ts';
import { audioLoading } from './kinetic-audio-loading.ts';
import { audioMeasurements } from './kinetic-audio-measure.ts';
import { verifyProductionRelease } from './kinetic-production-release.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

const origin = (process.env.KINETIC_TEST_ORIGIN ?? 'http://127.0.0.1:8787').replace(/\/$/, '');
requireLiveRunner(origin);
const source = process.env.KINETIC_RELEASE_SHA;
const name = process.env.KINETIC_AUDIO_BROWSER ?? 'chromium';
const checks: Record<string, unknown> = {};
const report = {
  check: 'kinetic-audio-acceptance',
  started: new Date().toISOString(),
  origin,
  browser: name,
  source: source ?? 'working-tree',
  passed: false,
  checks,
  error: '',
};
let browser: Browser | undefined;
let failure: unknown;
try {
  validateAudioOrigin(origin, source);
  if (source) {
    assert.match(source, /^[a-f0-9]{40}$/);
    assert.equal(origin, 'https://games.workbench-soft.com');
    const checkout = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    assert.equal(checkout, source, 'Production acceptance requires the deployed checkout');
    await verifyProductionRelease(source);
    checks.releaseBefore = source;
  }
  browser = await audioBrowser(name, origin, source);
  checks.loading = await audioLoading(browser, origin);
  checks.smoke = await audioSmoke(browser, origin);
  checks.failures = await audioFailures(browser, origin);
  checks.accessibility = await audioAccessibility(browser, origin);
  checks.measurements = await audioMeasurements(browser, origin);
  if (source) {
    await verifyProductionRelease(source);
    checks.releaseAfter = source;
  }
  report.passed = true;
} catch (error) {
  report.error = error instanceof Error ? (error.stack ?? error.message) : String(error);
  failure = error;
} finally {
  try {
    await browser?.close();
  } catch (error) {
    failure ??= error;
    report.passed = false;
    report.error ||= error instanceof Error ? error.message : String(error);
  }
  const json = JSON.stringify({ ...report, finished: new Date().toISOString() }, null, 2);
  if (process.env.KINETIC_AUDIO_REPORT) {
    await mkdir(dirname(process.env.KINETIC_AUDIO_REPORT), { recursive: true });
    await writeFile(process.env.KINETIC_AUDIO_REPORT, json + '\n');
  }
  console.log(json);
}
if (!report.passed) throw failure ?? new Error(report.error);
