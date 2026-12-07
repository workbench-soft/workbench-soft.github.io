import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { librarySmoke } from './kinetic-library-smoke.ts';
import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';

export async function initialPlacementSmoke(a: Page, b: Page) {
  await librarySmoke(a);
  await openPanel(a, 'library');
  await a.locator('[data-kind="hamster"]').click();
  if ((await a.locator('#toggle-inspector').getAttribute('aria-expanded')) === 'true')
    await a.locator('#close-inspector').click();
  await a.locator('#quick-place').click();
  await openPanel(a, 'inspector');
  await a.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  await b.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  assert.equal(await a.locator('[data-kind="hamster"]').isDisabled(), true);
  await a.getByRole('checkbox', { name: 'Available only' }).check();
  await a.locator('[data-kind="hamster"]').waitFor({ state: 'hidden' });
  await a.getByRole('checkbox', { name: 'Available only' }).uncheck();
  await a.locator('[data-kind="hamster"]').waitFor({ state: 'visible' });
  await openPanel(b, 'library');
  assert.equal(await b.locator('[data-kind="ball"]').isVisible(), false);
  await a.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  const partId = await a.locator('#part-picker').inputValue();
  assert.ok(partId, 'Keyboard placement selects the new object');
  const x = Number(await a.locator('#pos-x').textContent());
  assert.equal(x % 24, 0);
  assert.equal(Number(await a.locator('#pos-y').textContent()) % 24, 0);
  assert.equal(await b.locator('#grid-snap').inputValue(), '0');
  await a.locator('#grid-snap').selectOption('0');
  await a.locator('#move-right').click();
  await a.waitForFunction((expected) => Number(document.getElementById('pos-x')?.textContent) === expected, x + 10);
  await selectPart(b, partId);
  assert.equal(Number(await b.locator('#pos-x').textContent()), x + 10);
  return partId;
}
