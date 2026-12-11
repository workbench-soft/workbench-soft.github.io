import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { orbitGestureSmoke } from './kinetic-orbit-gesture-smoke.ts';
import { decodeView, VIEW_KEY } from '../src/kinetic/view-preferences.ts';

export async function toolbarSmoke(a: Page, b: Page) {
  await a.locator('#orbit').click();
  await a.locator('canvas.kinetic-3d').waitFor({ state: 'visible' });
  assert.equal(await a.locator('#orbit').getAttribute('aria-pressed'), 'true');
  assert.equal(await a.locator('#select').getAttribute('aria-pressed'), 'true');
  assert.equal(await b.locator('#orbit').getAttribute('aria-pressed'), 'false');
  const menu = a.locator('#view-options');
  await a.waitForFunction((key) => JSON.parse(localStorage.getItem(key) ?? 'null')?.orbit === true, VIEW_KEY);
  const before = decodeView(await a.evaluate((key) => localStorage.getItem(key), VIEW_KEY));
  assert.ok(before?.orbit);
  const direction = before.yaw > 0 ? 'orbit-left' : 'orbit-right';
  await menu.selectOption(direction);
  await a.waitForFunction(({ key, yaw }) => JSON.parse(localStorage.getItem(key) ?? 'null')?.yaw !== yaw, {
    key: VIEW_KEY,
    yaw: before.yaw,
  });
  const after = decodeView(await a.evaluate((key) => localStorage.getItem(key), VIEW_KEY));
  assert.ok(after?.orbit);
  assert.ok(Math.abs(after.yaw - before.yaw) > 0.01);
  assert.equal(after.pitch, before.pitch);
  assert.equal(after.scale, before.scale);
  assert.equal(await b.locator('#orbit').getAttribute('aria-pressed'), 'false');
  assert.equal(await menu.inputValue(), '');
  for (const [mode, limit] of [
    ['low', 750_000],
    ['medium', 1_600_000],
    ['high', 4_000_000],
  ] as const) {
    await menu.selectOption(`quality-${mode}`);
    await a.waitForFunction((tier) => localStorage.getItem('kinetic-render-quality-v1') === tier, mode);
    await a.waitForFunction((cap) => {
      const canvas = document.querySelector('canvas.kinetic-3d') as HTMLCanvasElement;
      return canvas.width * canvas.height <= cap;
    }, limit);
    assert.match((await menu.getAttribute('aria-label')) ?? '', new RegExp(mode, 'i'));
  }
  await menu.selectOption('quality-auto');
  assert.equal(await a.evaluate(() => localStorage.getItem('kinetic-render-quality-v1')), 'auto');
  await a.locator('#orbit').click();
  await a.locator('canvas.kinetic-3d').waitFor({ state: 'hidden' });
  assert.equal(await a.locator('#select').getAttribute('aria-pressed'), 'true');
  assert.equal(await menu.locator('option[value="orbit-left"]').count(), 0);
  // Orbit toggles now fit the scene. Restore the workshop camera before later
  // shared-room scenarios place reference parts at the visible centre.
  await a.locator('#view-options').selectOption('reset-view');
  await orbitGestureSmoke(a);
}
