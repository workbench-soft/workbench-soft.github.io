import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chromium, type Page } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { v2Smoke } from './kinetic-v2-smoke.ts';
import { verifyProductionRelease } from './kinetic-production-release.ts';
import { v2FailureEvidence, v2Step } from './kinetic-v2-smoke-evidence.ts';
import { dismissFirstVisitTutorial } from './kinetic-tutorial-dismiss.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

requireLiveRunner();

// Fixed production origin and fresh contexts: never consume an existing user room/profile.
const origin = 'https://games.workbench-soft.com';
const sourceSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
assert.match(sourceSha, /^[a-f0-9]{40}$/);
if (process.env.KINETIC_RELEASE_SHA) assert.equal(sourceSha, process.env.KINETIC_RELEASE_SHA);
await verifyProductionRelease(sourceSha);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const pages: Page[] = [];
const errors: string[] = [];
const consoleErrors: string[] = [];
const httpErrors: string[] = [];
const requestFailures: string[] = [];
try {
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const a = await desktop.newPage();
  const b = await mobile.newPage();
  pages.push(a, b);
  for (const page of [a, b]) {
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('response', (response) => {
      if (new URL(response.url()).origin === origin && response.status() >= 400)
        httpErrors.push(`${response.status()} ${response.url()}`);
    });
    page.on('requestfailed', (request) => {
      if (new URL(request.url()).origin === origin)
        requestFailures.push(`${request.failure()?.errorText}: ${request.url()}`);
    });
  }
  assert.equal((await a.goto(origin + '/games/kinetic/?resume=1'))?.status(), 200);
  await a.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await dismissFirstVisitTutorial(a);
  assert.match(new URL(a.url()).searchParams.get('room') ?? '', /^[a-f0-9]{24}$/);
  assert.equal((await b.goto(a.url()))?.status(), 200);
  await b.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await a.waitForFunction(() => document.getElementById('people')?.textContent === '2 online');
  await v2Smoke(a, b);
  v2Step('Validate production accessibility, layout, network errors and live release');
  for (const page of [a, b]) {
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    assert.deepEqual(
      results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
      [],
    );
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      'No horizontal overflow',
    );
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(consoleErrors, []);
  assert.deepEqual(httpErrors, []);
  assert.deepEqual(requestFailures, []);
  await verifyProductionRelease(sourceSha);
  console.log(
    JSON.stringify(
      {
        check: 'kinetic-v2-production',
        sourceSha,
        origin,
        passed: [
          'seed selection',
          'UUID placement and wiring',
          'victory and credit',
          'reload',
          'reset',
          'seed bounds',
          'axe',
          'layout',
          'HTTP and browser errors',
          'live build identity before and after',
        ],
        devices: ['desktop browser', 'mobile browser emulation'],
      },
      null,
      2,
    ),
  );
} catch (error) {
  console.error(JSON.stringify({ errors, consoleErrors, httpErrors, requestFailures }));
  await v2FailureEvidence(pages, error);
  throw error;
} finally {
  await browser.close();
}
