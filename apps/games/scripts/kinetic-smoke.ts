import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { circuitSmoke } from './kinetic-circuit-smoke.ts';
import { transmissionSmoke } from './kinetic-transmission-smoke.ts';
import { precisionSmoke } from './kinetic-precision-smoke.ts';
import { inverterSmoke } from './kinetic-inverter-smoke.ts';
import { librarySmoke } from './kinetic-library-smoke.ts';
import { selectionSmoke } from './kinetic-selection-smoke.ts';
import { keyboardSmoke } from './kinetic-keyboard-smoke.ts';
import { resumeSmoke } from './kinetic-resume-smoke.ts';

const origin = process.env.KINETIC_TEST_ORIGIN ?? 'http://127.0.0.1:8787';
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
  await keyboardSmoke(a);
  await b.goto(a.url());
  await b.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await a.waitForFunction(() => document.getElementById('people')?.textContent === '2 online');
  assert.equal(await a.locator('#objective-title').textContent(), 'Hamster express');
  await librarySmoke(a);
  await a.locator('[data-kind="hamster"]').click();
  await a.locator('#place-center').click();
  await a.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  await b.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  assert.equal(await a.locator('[data-kind="hamster"]').isDisabled(), true);
  await a.getByRole('checkbox', { name: 'Available only' }).check();
  await a.locator('[data-kind="hamster"]').waitFor({ state: 'hidden' });
  await a.getByRole('checkbox', { name: 'Available only' }).uncheck();
  await a.locator('[data-kind="hamster"]').waitFor({ state: 'visible' });
  assert.equal(await b.locator('[data-kind="ball"]').isVisible(), false);
  const partId = await a.locator('#part-picker').inputValue();
  assert.ok(partId, 'Keyboard placement selects the new object');
  const x = Number(await a.locator('#pos-x').textContent());
  assert.equal(x % 24, 0);
  assert.equal(Number(await a.locator('#pos-y').textContent()) % 24, 0);
  assert.equal(await b.locator('#grid-snap').inputValue(), '0');
  await a.locator('#grid-snap').selectOption('0');
  await a.locator('#move-right').click();
  await a.waitForFunction((expected) => Number(document.getElementById('pos-x')?.textContent) === expected, x + 10);
  await b.locator('#part-picker').selectOption(partId);
  assert.equal(Number(await b.locator('#pos-x').textContent()), x + 10);
  await selectionSmoke(a, b, partId);
  await a.locator('#play').click();
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
  await b.locator('#pause').click();
  await a.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
  assert.match(await a.locator('#play').innerText(), /Resume/);
  await a.locator('#board').press('Space');
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
  await a.locator('#reset').click();
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
  await a.locator('#orbit').click();
  await a.locator('canvas.kinetic-3d').waitFor({ state: 'visible' });
  assert.equal(await a.locator('#orbit').getAttribute('aria-pressed'), 'true');
  assert.equal(await a.locator('#pan').getAttribute('aria-pressed'), 'true');
  assert.equal(await b.locator('#orbit').getAttribute('aria-pressed'), 'false');
  await a.locator('#orbit').click();
  await a.locator('canvas.kinetic-3d').waitFor({ state: 'hidden' });
  assert.equal(await a.locator('#select').getAttribute('aria-pressed'), 'true');
  await circuitSmoke(a, b);
  await transmissionSmoke(a, b);
  await inverterSmoke(a, b);
  await precisionSmoke(a, b);
  const idleFrames = await a.evaluate(async () => {
    let count = 0;
    const original = window.requestAnimationFrame;
    window.requestAnimationFrame = (callback) => {
      count++;
      return original.call(window, callback);
    };
    try {
      await new Promise((resolve) => setTimeout(resolve, 250));
      return count;
    } finally {
      window.requestAnimationFrame = original;
    }
  });
  assert.ok(idleFrames <= 2, 'Idle editor does not schedule continuous frames: ' + idleFrames);
  for (const page of [a, b]) {
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    assert.deepEqual(
      results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
      [],
    );
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      'No page-level horizontal overflow',
    );
  }
  await resumeSmoke(a);
  assert.deepEqual(errors, []);
  console.log('Kinetic browser smoke passed: collaboration, editing, simulation, orbit, accessibility and resume.');
} finally {
  await browser.close();
}
