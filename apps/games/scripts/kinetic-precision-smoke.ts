import { selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function precisionSmoke(a: Page, b: Page) {
  await selectPart(a, 'challenge-receiver');
  await a.locator('#precise-panel > details > summary').click();
  assert.equal(await a.locator('#precise-x').isDisabled(), true);
  const inverter = await a.locator('#part-picker option').filter({ hasText: 'NOT gate' }).getAttribute('value');
  assert.ok(inverter);
  await selectPart(a, inverter);
  await selectPart(b, inverter);
  for (const page of [a, b])
    assert.equal(await page.locator('#precise-x').isDisabled(), true, 'Completed runs preserve their blueprint');
  await a.locator('#reset').click();
  for (const page of [a, b]) {
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
    await selectPart(page, inverter);
  }
  await a.locator('#precise-x').fill('999');
  await b.locator('#move-right').click();
  await a.waitForFunction(() => document.getElementById('precise-status')?.textContent?.includes('Unsubmitted'));
  assert.notEqual(await a.locator('#precise-x').inputValue(), '999');
  const before = await b.locator('#precise-x').inputValue();
  await a.locator('#precise-x').fill('1,2.3');
  await a.locator('#apply-pose').click();
  assert.equal(await a.locator('#precise-x').getAttribute('aria-invalid'), 'true');
  assert.equal(await a.locator('#precise-x').evaluate((node) => node === document.activeElement), true);
  assert.match((await a.locator('#precise-status').textContent()) ?? '', /finite number/);
  assert.equal(await b.locator('#precise-x').inputValue(), before);
  await a.locator('#precise-x').fill('420,25');
  await a.locator('#precise-y').fill('215.5');
  await a.locator('#precise-angle').fill('22,5');
  await a.locator('#apply-pose').click();
  await b.waitForFunction(() => (document.getElementById('precise-x') as HTMLInputElement).value === '420.25');
  assert.equal(await b.locator('#precise-y').inputValue(), '215.5');
  assert.equal(await b.locator('#precise-angle').inputValue(), '22.5');
  await a.locator('#connection-picker').selectOption({ label: 'Wire from 2. Optical sensor' });
  await b.locator('#connection-picker').selectOption({ label: 'Wire from 2. Optical sensor' });
  const remaining = await b.locator('#connection-picker option').filter({ hasText: 'Wire to' }).getAttribute('value');
  assert.ok(remaining);
  await a.locator('#unlink-selected').click();
  await b.waitForFunction(() => document.getElementById('wire-count')?.textContent === '1 / 2');
  assert.equal(await b.locator('#connection-picker option').count(), 2);
  assert.equal(await b.locator('#connection-picker').inputValue(), '');
  assert.equal(await b.locator('#unlink-selected').isDisabled(), true);
  await b.locator('#connection-picker').selectOption(remaining);
  assert.equal(await b.locator('#unlink-selected').isDisabled(), false);
}
