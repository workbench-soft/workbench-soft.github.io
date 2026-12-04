import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { previewKind, placementShot } from './kinetic-placement-preview-support.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';

export async function placementAngleSmoke(page: Page, watch: HistoryWatch) {
  await previewKind(page, 'ramp');
  const angle = page.locator('#placement-angle');
  const node = await angle.elementHandle();
  assert.equal(await angle.inputValue(), '17.189');
  assert.match((await page.locator('#placement-description').textContent()) ?? '', /150 × 16 px/);
  const count = watch.commands.length;
  await angle.fill('1,2,3');
  assert.equal(await angle.getAttribute('aria-invalid'), 'true');
  assert.equal(await page.locator('#place-center').isDisabled(), true);
  assert.ok((await page.locator('#placement-angle-error').textContent())?.trim());
  await angle.press('Enter');
  await paint(page);
  assert.equal(watch.commands.length, count, 'Invalid text and native field Enter never place a part');
  assert.equal(
    await angle.evaluate((current, prior) => current === prior, node),
    true,
    'Angle typing retains its node',
  );
  assert.equal(await angle.evaluate((current) => current === document.activeElement), true);
  await page.locator('#placement-angle-error').scrollIntoViewIfNeeded();
  await placementShot(page, 'invalid-angle');
  await accessibilitySmoke([page]);
  await angle.fill('17,5');
  assert.equal(await angle.inputValue(), '17,5', 'Locale input is retained while editing');
  await angle.press('Enter');
  await paint(page);
  assert.equal(watch.commands.length, count, 'Valid field Enter also preserves native text editing');
  await page.locator('#board').press('r');
  assert.equal(await angle.inputValue(), '32.5');
  await page.locator('#board').press('Shift+r');
  assert.equal(await angle.inputValue(), '17.5');
  await page.locator('#keyboard-shortcuts').uncheck();
  await page.locator('#board').press('r');
  await page.locator('#board').press('Enter');
  await paint(page);
  assert.equal(await angle.inputValue(), '17.5');
  assert.equal(watch.commands.length, count, 'The preference disables preview shortcuts');
  await page.locator('#keyboard-shortcuts').check();
  await page.locator('#placement-rotate-right').click();
  assert.equal(await angle.inputValue(), '32.5');
  await page.locator('#placement-rotate-left').click();
  assert.equal(await angle.inputValue(), '17.5');
  await page.locator('#board').press('Escape');
  await angle.waitFor({ state: 'detached' });
  assert.equal(await page.locator('#place-center').isDisabled(), true);
  assert.equal(watch.commands.length, count, 'Cancel leaves the saved design unchanged');
  await node?.dispose();
}
