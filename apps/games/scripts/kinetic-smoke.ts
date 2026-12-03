import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';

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
  await b.goto(a.url());
  await b.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await a.waitForFunction(() => document.getElementById('people')?.textContent === '2 online');
  assert.equal(await a.locator('#objective-title').textContent(), 'Hamster express');
  await a.locator('[data-kind="hamster"]').click();
  await a.locator('#place-center').click();
  await a.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  await b.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  assert.equal(await a.locator('[data-kind="hamster"]').isDisabled(), true);
  assert.equal(await b.locator('[data-kind="ball"]').isVisible(), false);
  const partId = await a.locator('#part-picker').inputValue();
  assert.ok(partId, 'Keyboard placement selects the new object');
  const x = Number(await a.locator('#pos-x').textContent());
  await a.locator('#move-right').click();
  await a.waitForFunction((expected) => Number(document.getElementById('pos-x')?.textContent) === expected, x + 10);
  await b.locator('#part-picker').selectOption(partId);
  assert.equal(Number(await b.locator('#pos-x').textContent()), x + 10);
  await a.locator('#play').click();
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
  await b.locator('#pause').click();
  await a.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
  await a.locator('#reset').click();
  await a.locator('#orbit').click();
  await a.locator('canvas.kinetic-3d').waitFor({ state: 'visible' });
  await a.locator('#orbit').click();
  await a.locator('canvas.kinetic-3d').waitFor({ state: 'hidden' });
  a.once('dialog', (dialog) => void dialog.accept());
  await a.locator('#level').selectOption('-14');
  await b.waitForFunction(() => document.getElementById('objective-title')?.textContent === 'Light the wind');
  await a.locator('[data-kind="switchedFan"]').click();
  await a.locator('#place-center').click();
  await a.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  const fan = await a.locator('#part-picker').inputValue();
  await a.locator('#part-picker').selectOption('challenge-sensor');
  await a.locator('#connect-selected').click();
  await a.locator('#part-picker').selectOption(fan);
  await a.locator('#connect-selected').click();
  await b.waitForFunction(() => document.getElementById('wire-count')?.textContent === '1 / 1');
  await b.locator('#part-picker').selectOption(fan);
  await a.locator('#play').click();
  await b.waitForFunction(() => document.getElementById('signal-state')?.textContent === 'Signal: active');
  await b.locator('#pause').click();
  await a.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
  await b.locator('#disconnect-selected').click();
  await a.waitForFunction(() => document.getElementById('wire-count')?.textContent === '0 / 1');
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
  assert.deepEqual(errors, []);
  console.log(
    'Kinetic browser smoke passed: two clients, keyboard editing, run/pause, GPU orbit, responsive layout and axe.',
  );
} finally {
  await browser.close();
}
