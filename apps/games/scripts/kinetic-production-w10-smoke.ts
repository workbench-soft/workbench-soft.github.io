import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { offlineProjectSmoke } from './kinetic-offline-project-smoke.ts';
import { localDraftSmoke } from './kinetic-local-draft-smoke.ts';
import { progressBackupSmoke } from './kinetic-progress-smoke.ts';
import { verifyProductionRelease } from './kinetic-production-release.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

requireLiveRunner();

const origin = 'https://games.workbench-soft.com';
const sourceSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
assert.match(sourceSha, /^[a-f0-9]{40}$/);
if (process.env.KINETIC_RELEASE_SHA) assert.equal(sourceSha, process.env.KINETIC_RELEASE_SHA);
await verifyProductionRelease(sourceSha);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    await page.goto(origin + '/games/kinetic/?draft=invalid');
    await offlineProjectSmoke(page);
    if (viewport.width > 600) {
      await localDraftSmoke(page);
      await progressBackupSmoke(page);
    }
    await context.close();
  }
  await verifyProductionRelease(sourceSha);
  console.log(
    JSON.stringify(
      {
        check: 'kinetic-w10-production',
        sourceSha,
        origin,
        passed: [
          'named projects and revision recovery',
          'atomic local group copy/delete, exact settings and links, saved revision restoration and reload',
          'quota and stale edits',
          'private copy publication',
          'progress preview, merge and export',
          'offline cold reopening',
          'local physics pause and resume',
          'offline earned victory and interrupted-progress recovery',
          'exact deployed build identity',
        ],
        devices: ['desktop browser', 'mobile browser emulation'],
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
