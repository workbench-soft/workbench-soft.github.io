import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { manualSwitchSmoke } from './kinetic-manual-switch-smoke.ts';
import { dismissFirstVisitTutorial } from './kinetic-tutorial-dismiss.ts';

// Dedicated disposable room. Never accept a user room URL or existing browser profile.
const origin = 'https://games.workbench-soft.com';
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const a = await desktop.newPage();
  const b = await mobile.newPage();
  const errors: string[] = [];
  for (const page of [a, b]) page.on('pageerror', (error) => errors.push(error.message));
  await a.goto(origin + '/games/kinetic/');
  await a.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await dismissFirstVisitTutorial(a);
  assert.ok(new URL(a.url()).searchParams.get('room'), 'New isolated workshop created');
  await b.goto(a.url());
  await b.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await a.waitForFunction(() => document.getElementById('people')?.textContent === '2 online');
  await manualSwitchSmoke(a, b);
  assert.deepEqual(errors, []);
  console.log('Production Kinetic W04 smoke passed: shared switch, motor power, reconnect and reset.');
} finally {
  await browser.close();
}
