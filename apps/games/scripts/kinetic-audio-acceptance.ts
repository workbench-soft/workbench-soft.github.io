import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { audioSmoke } from './kinetic-audio-smoke.ts';
import { verifyProductionRelease } from './kinetic-production-release.ts';

const origin = process.env.KINETIC_TEST_ORIGIN ?? 'http://127.0.0.1:8787';
const source = process.env.KINETIC_RELEASE_SHA;
if (source) {
  assert.match(source, /^[a-f0-9]{40}$/);
  assert.equal(origin, 'https://games.workbench-soft.com');
  await verifyProductionRelease(source);
}
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  await audioSmoke(browser, origin);
  if (source) await verifyProductionRelease(source);
} finally {
  await browser.close();
}
