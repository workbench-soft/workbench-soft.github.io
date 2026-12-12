import assert from 'node:assert/strict';
import { firefox, webkit } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { dismissFirstVisitTutorial } from './kinetic-tutorial-dismiss.ts';
import { manualSwitchSmoke } from './kinetic-manual-switch-smoke.ts';
import { pneumaticSmoke } from './kinetic-pneumatic-smoke.ts';
import { pulseButtonSmoke } from './kinetic-button-smoke.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';

const name = process.env.KINETIC_BROWSER;
assert.ok(name === 'firefox' || name === 'webkit', 'Choose Firefox or WebKit');
const origin = process.env.KINETIC_TEST_ORIGIN ?? 'https://127.0.0.1:8787';
const browser = await (name === 'firefox' ? firefox : webkit).launch();
try {
  const desktop = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    ignoreHTTPSErrors: true,
  });
  const touch = await browser.newContext({
    viewport: { width: 390, height: 844 },
    ignoreHTTPSErrors: true,
    hasTouch: true,
    ...(name === 'webkit' ? { isMobile: true } : {}),
  });
  const a = await desktop.newPage();
  const b = await touch.newPage();
  const errors: string[] = [];
  for (const page of [a, b]) page.on('pageerror', (error) => errors.push(error.message));
  await a.goto(origin + '/games/kinetic/?resume=1');
  await connected(a);
  await dismissFirstVisitTutorial(a);
  await b.goto(a.url());
  await connected(b);
  await manualSwitchSmoke(a, b);
  await pneumaticSmoke(a, b, false);
  await pulseButtonSmoke(a, b);
  await accessibilitySmoke([a, b]);
  assert.deepEqual(errors, [], name + ' did not throw page errors');
  console.log('W04 ' + name + ' acceptance passed: live inputs, pressure, motion, reset, roles and accessibility.');
} finally {
  await browser.close();
}
