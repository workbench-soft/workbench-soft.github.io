import { selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function selectionSmoke(a: Page, b: Page, partId: string) {
  const card = a.locator('#selected-part-card');
  assert.equal(await card.locator('svg').isVisible(), true);
  assert.equal(await a.locator('#context-settings').count(), 0);
  await a.bringToFront();
  // Campaign placement deliberately retains the repeat draft after the first saved part.
  // Canvas linking is unavailable until that draft is cancelled; the exact port remains accessible.
  const cancel = a.locator('#placement-cancel');
  await cancel.waitFor({ state: 'visible' });
  await a.locator('#context-connections').click();
  assert.equal(await a.locator('#connection-on-board').isVisible(), false);
  await a.waitForFunction(() => document.activeElement?.id === 'connection-port');
  await cancel.click();
  await a.locator('.placement-panel[data-preview-state="idle"]').waitFor({ state: 'attached' });
  assert.equal(await a.locator('#part-picker').inputValue(), partId);
  await a.locator('#context-connections').click();
  await a.waitForFunction(() => document.activeElement?.id === 'connection-on-board');
  assert.equal(await a.locator('#inspector-connections').getAttribute('open'), '');
  // Native disclosure layout may settle after the context action has returned.
  const port = a.locator('#connection-port');
  await port.waitFor({ state: 'visible' });
  await a.keyboard.press('Tab');
  assert.equal(await port.evaluate((node) => node === document.activeElement && node.matches(':focus-visible')), true);
  const panel = a.locator('#part-properties');
  await panel.locator('summary').click();
  assert.match(await panel.innerText(), /Motor-driven/);
  assert.match(await panel.innerText(), /94 × 94 px/);
  const picker = a.locator('#part-picker');
  assert.equal(await a.locator('#duplicate').isDisabled(), true);
  assert.equal(await a.locator('#place-center').isDisabled(), true);
  const move = a.locator('#move-right');
  assert.equal(await move.isEnabled(), true);
  await picker.focus();
  const x = Number(await a.locator('#pos-x').textContent());
  await selectPart(b, partId);
  await b.locator('#move-right').click();
  await a.waitForFunction((expected) => Number(document.getElementById('pos-x')?.textContent) === expected, x + 10);
  assert.equal(await picker.inputValue(), partId);
  assert.equal(await picker.evaluate((node) => node === document.activeElement), true);
  assert.equal(await panel.getAttribute('open'), '');
  await panel.locator('summary').click();
  await picker.selectOption('');
  assert.equal(await card.count(), 0);
  assert.equal(await move.isDisabled(), true);
  assert.equal(await a.locator('#delete').isDisabled(), true);
  await picker.selectOption(partId);
  assert.equal(await move.isEnabled(), true);
}
