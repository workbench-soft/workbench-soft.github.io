import { selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function selectionSmoke(a: Page, b: Page, partId: string) {
  const card = a.locator('#selected-part-card');
  assert.equal(await card.locator('svg').isVisible(), true);
  assert.equal(await a.locator('#context-settings').count(), 0);
  await a.locator('#context-connections').click();
  assert.equal(await a.locator('#connection-on-board').evaluate((node) => node === document.activeElement), true);
  assert.equal(await a.locator('#connection-port').isVisible(), true);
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
