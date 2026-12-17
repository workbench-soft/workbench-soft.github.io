import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { verifyRelease } from './kinetic-release-http.ts';
import { manualSwitchSmoke } from './kinetic-manual-switch-smoke.ts';
import { pneumaticSmoke } from './kinetic-pneumatic-smoke.ts';
import { pulseButtonSmoke } from './kinetic-button-smoke.ts';
import { dismissFirstVisitTutorial } from './kinetic-tutorial-dismiss.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

requireLiveRunner();

const release = await verifyRelease(new URL('https://games.workbench-soft.com'), process.env.KINETIC_EXPECTED_COMMIT);
console.log('W04 production release marker:', release);

// Only newly created disposable rooms; never consume a user room or browser profile.
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const a = await desktop.newPage(),
    b = await mobile.newPage();
  const errors: string[] = [];
  for (const page of [a, b]) page.on('pageerror', (error) => errors.push(error.message));
  await a.goto('https://games.workbench-soft.com/games/kinetic/?resume=1');
  await a.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await dismissFirstVisitTutorial(a);
  assert.ok(new URL(a.url()).searchParams.get('room'), 'Created an isolated workshop');
  await b.goto(a.url());
  await b.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await manualSwitchSmoke(a, b);
  await pneumaticSmoke(a, b);
  await pulseButtonSmoke(a, b);
  assert.deepEqual(errors, []);
  console.log(
    'W04 production acceptance passed: live switches, pneumatic force, vent/return, permissions, reconnect, reset and pulse button.',
  );
} finally {
  await browser.close();
}
