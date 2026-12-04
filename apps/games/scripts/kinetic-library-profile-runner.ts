import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { chromium } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { libraryProfile } from './kinetic-library-profile.ts';
import { libraryInventoryProfile } from './kinetic-library-inventory-profile.ts';
import { libraryDomStress } from './kinetic-library-dom-stress.ts';

// Baseline-compatible: only existing public controls, in a fresh disposable room and context.
const origin = process.env.KINETIC_TEST_ORIGIN ?? 'http://127.0.0.1:8787';
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const releaseURL = () => origin + '/games/kinetic/release.json?probe=' + randomUUID();
  const marker = await context.request.get(releaseURL(), { headers: { 'Cache-Control': 'no-cache' } });
  const release: unknown = marker.ok() ? await marker.json() : null;
  if (!['127.0.0.1', 'localhost'].includes(new URL(origin).hostname)) {
    assert.equal(marker.status(), 200, 'A deployed baseline must expose its release marker');
    const commit = (release as { commit?: string })?.commit ?? '';
    assert.match(commit, /^[a-f0-9]{40}$/);
    assert.deepEqual(release, { schemaVersion: 1, commit });
  }
  if (process.env.KINETIC_RELEASE_SHA)
    assert.deepEqual(release, { schemaVersion: 1, commit: process.env.KINETIC_RELEASE_SHA });
  await page.goto(origin + '/games/kinetic/?new=1');
  await connected(page);
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  const inventory = await libraryInventoryProfile(page, 'hamster');
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  page.once('dialog', (dialog) => void dialog.accept());
  await page.locator('#level').selectOption('-1');
  await page.locator('#objective').waitFor({ state: 'detached' });
  const actual = await libraryProfile(page);
  const synthetic = await libraryDomStress(page);
  console.log(JSON.stringify({ origin, release, browser: browser.version(), actual, inventory, synthetic }, null, 2));
  if (release)
    assert.deepEqual(
      await (await context.request.get(releaseURL(), { headers: { 'Cache-Control': 'no-cache' } })).json(),
      release,
    );
} finally {
  await browser.close();
}
