import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { campaignSmoke } from './kinetic-campaign-smoke.ts';
import { productionCampaignCatalogue, productionCampaignHints } from './kinetic-production-campaign-checks.ts';
import { verifyProductionRelease } from './kinetic-production-release.ts';
import { dismissFirstVisitTutorial } from './kinetic-tutorial-dismiss.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

requireLiveRunner();

// Never accept an existing room URL, browser profile, or alternate production origin.
const origin = 'https://games.workbench-soft.com';
const expectedSha = process.env.KINETIC_EXPECTED_SHA ?? '';
assert.match(expectedSha, /^[0-9a-f]{40}$/, 'Provide the full deployed release SHA in KINETIC_EXPECTED_SHA');
const checkoutSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
assert.equal(checkoutSha, expectedSha, 'Production assertions must come from the requested release commit');
const directory = process.env.KINETIC_SCREENSHOT_DIR ?? join(tmpdir(), 'kinetic-campaign-production');
mkdirSync(directory, { recursive: true });
process.env.KINETIC_SCREENSHOT_DIR = directory;
const report = {
  expectedSha,
  checkoutSha,
  origin,
  gamesWorkflowRunId: process.env.KINETIC_GAMES_RUN_ID || null,
  liveReleaseVerifiedBefore: false,
  liveReleaseVerifiedAfter: false,
  startedAt: new Date().toISOString(),
  status: 'running',
  error: '',
  catalogue: { curated: 0, authored: 0 },
  hints: [] as Awaited<ReturnType<typeof productionCampaignHints>>,
};
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const deadline = setTimeout(() => void browser.close(), 180_000);
const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const a = await desktop.newPage();
const b = await mobile.newPage();
const errors: string[] = [];
const hintRequests: string[] = [];
try {
  await verifyProductionRelease(expectedSha);
  report.liveReleaseVerifiedBefore = true;
  for (const page of [a, b]) {
    page.setDefaultTimeout(20_000);
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => {
      if (new URL(request.url()).pathname === '/api/kinetic/campaign-hint') hintRequests.push(request.url());
    });
  }
  await a.goto(origin + '/games/kinetic/?resume=1');
  await a.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await dismissFirstVisitTutorial(a);
  assert.ok(new URL(a.url()).searchParams.get('room'), 'A fresh isolated public workshop was created');
  await b.goto(a.url());
  await b.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await a.waitForFunction(() => document.getElementById('people')?.textContent === '2 online');
  report.catalogue = await productionCampaignCatalogue(a);
  report.hints = await productionCampaignHints(desktop.request, origin);
  await campaignSmoke(a, b, hintRequests);
  assert.deepEqual(errors, []);
  await verifyProductionRelease(expectedSha);
  report.liveReleaseVerifiedAfter = true;
  report.status = 'passed';
} catch (error) {
  report.status = 'failed';
  report.error = String(error).slice(0, 2000);
  await Promise.allSettled(
    [a, b].map((page, index) =>
      page.screenshot({
        path: join(directory, 'kinetic-campaign-failure-' + (index ? 'mobile' : 'desktop') + '.png'),
        timeout: 5000,
      }),
    ),
  );
  throw error;
} finally {
  clearTimeout(deadline);
  writeFileSync(join(directory, 'kinetic-campaign-production-report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report));
  await browser.close();
}
