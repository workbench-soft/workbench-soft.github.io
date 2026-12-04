import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { V2_COUNT, v2LevelId } from '../src/shared/machine-v2-id.ts';
import { generateV2 } from '../src/shared/machine-v2-generator.ts';
import { v2ReferenceSmoke } from './kinetic-v2-reference-smoke.ts';

function waitForLevel(page: Page, id: number) {
  return page.waitForFunction(
    (expected) => (document.getElementById('level') as HTMLSelectElement)?.value === expected,
    String(id),
  );
}

export async function v2Smoke(a: Page, b: Page) {
  a.once('dialog', (dialog) => void dialog.accept());
  await a.locator('#level').selectOption(String(v2LevelId(1)));
  await Promise.all([waitForLevel(a, v2LevelId(1)), waitForLevel(b, v2LevelId(1))]);
  assert.equal(await a.locator('#campaign-kind').inputValue(), 'v2');
  assert.equal(await b.locator('#mission-number').inputValue(), '1');
  assert.equal(await a.locator('#mission-number').getAttribute('max'), String(V2_COUNT));
  for (const page of [a, b])
    assert.equal(await page.locator('#mission-hint').evaluate((node) => (node as HTMLDetailsElement).open), false);
  await v2ReferenceSmoke(a, b, generateV2(v2LevelId(1)), v2LevelId(1));
  await a.locator('#mission-number').fill('101');
  a.once('dialog', (dialog) => void dialog.accept());
  await a.locator('#mission-number').press('Enter');
  await Promise.all([waitForLevel(a, v2LevelId(101)), waitForLevel(b, v2LevelId(101))]);
  assert.equal(await b.locator('#level option:checked').textContent(), 'Generator V2 · seed 101');
  await b.reload();
  await b.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await waitForLevel(b, v2LevelId(101));
  assert.equal(await b.locator('#campaign-kind').inputValue(), 'v2');
  assert.equal(await b.locator('#mission-number').inputValue(), '101');
  await a.locator('#mission-number').fill(String(V2_COUNT + 1));
  assert.equal(
    await a.locator('#mission-number').evaluate((input) => (input as HTMLInputElement).validity.rangeOverflow),
    true,
  );
  await a.locator('#mission-jump button').click();
  assert.equal(await b.locator('#level').inputValue(), String(v2LevelId(101)));
  await a.locator('#mission-number').fill('101');
  await a.locator('#reset').click();
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
  assert.equal(await b.locator('#level').inputValue(), String(v2LevelId(101)));
  if (process.env.KINETIC_V2_SCREENSHOT) await a.screenshot({ path: process.env.KINETIC_V2_SCREENSHOT });
}
