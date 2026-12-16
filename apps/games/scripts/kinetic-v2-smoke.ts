import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { V2_COUNT, v2LevelId } from '../src/shared/machine-v2-id.ts';
import { generateV2 } from '../src/shared/machine-v2-generator.ts';
import { v2ReferenceSmoke } from './kinetic-v2-reference-smoke.ts';
import { v2Credits, v2Saved, waitForV2Mission } from './kinetic-v2-smoke-sync.ts';
import { v2FailureEvidence, v2Step } from './kinetic-v2-smoke-evidence.ts';
import { closePanels, openPanel } from './kinetic-panel-smoke-support.ts';

async function openV2Jump(page: Page) {
  await openPanel(page, 'inspector', false);
  const project = page.locator('#inspector-project');
  if (!(await project.evaluate((node) => (node as HTMLDetailsElement).open)))
    await project.locator(':scope > summary').click();
  const number = page.locator('#mission-number');
  await number.waitFor({ state: 'visible' });
  return number;
}

async function checkV2(a: Page, b: Page) {
  v2Step('Drain startup or previous smoke requests');
  await Promise.all([a, b].map(closePanels));
  await Promise.all([a, b].map((page) => page.waitForLoadState('networkidle')));
  await Promise.all([a, b].map(v2Saved));
  v2Step('Select seed 1 and finish both credit refreshes');
  const first = await openV2Jump(a);
  await a.locator('#campaign-kind').selectOption('v2');
  await first.fill('1');
  a.once('dialog', (dialog) => void dialog.accept());
  await v2Credits([a, b], () => first.press('Enter'));
  await Promise.all([a, b].map((page) => waitForV2Mission(page, v2LevelId(1))));
  assert.equal(await a.locator('#campaign-kind').inputValue(), 'v2');
  assert.equal(await b.locator('#mission-number').inputValue(), '1');
  assert.equal(await a.locator('#mission-number').getAttribute('max'), String(V2_COUNT));
  for (const page of [a, b])
    assert.equal(await page.locator('#mission-hint').evaluate((node) => (node as HTMLDetailsElement).open), false);
  await v2ReferenceSmoke(a, b, generateV2(v2LevelId(1)), v2LevelId(1));
  v2Step('Select seed 101 and finish both credit refreshes');
  const next = await openV2Jump(a);
  await next.fill('101');
  a.once('dialog', (dialog) => void dialog.accept());
  await v2Credits([a, b], () => next.press('Enter'));
  await Promise.all([a, b].map((page) => waitForV2Mission(page, v2LevelId(101))));
  v2Step('Reload mobile on seed 101');
  await v2Credits([b], () => b.reload());
  await b.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await waitForV2Mission(b, v2LevelId(101));
  assert.equal(await b.locator('#campaign-kind').inputValue(), 'v2');
  assert.equal(await b.locator('#mission-number').inputValue(), '101');
  v2Step('Reject out-of-range seed and preserve seed 101 through reset');
  await a.locator('#mission-number').fill(String(V2_COUNT + 1));
  assert.equal(
    await a.locator('#mission-number').evaluate((input) => (input as HTMLInputElement).validity.rangeOverflow),
    true,
  );
  await a.locator('#mission-jump button').click();
  await waitForV2Mission(b, v2LevelId(101));
  await a.locator('#mission-number').fill('101');
  await a.locator('#reset').click();
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
  await waitForV2Mission(b, v2LevelId(101));
  if (process.env.KINETIC_V2_SCREENSHOT) await a.screenshot({ path: process.env.KINETIC_V2_SCREENSHOT });
}

export async function v2Smoke(a: Page, b: Page) {
  try {
    await checkV2(a, b);
  } catch (error) {
    await v2FailureEvidence([a, b], error);
    throw error;
  }
}
