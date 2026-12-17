import { selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { chooseCuratedMission } from './kinetic-choose-curated-mission.ts';

export async function transmissionSmoke(a: Page, b: Page) {
  a.once('dialog', (dialog) => void dialog.accept());
  await chooseCuratedMission(a, -19);
  await b.waitForFunction(() => document.getElementById('objective-title')?.textContent === 'Reverse the rotation');
  const toggle = a.locator('#toggle-objective');
  if ((await toggle.getAttribute('aria-expanded')) === 'false') await toggle.click();
  const hint = a.locator('#mission-hint');
  await hint.locator('summary').click();
  assert.equal(await hint.evaluate((node) => (node as HTMLDetailsElement).open), true);
  assert.equal(await b.locator('#mission-hint').evaluate((node) => (node as HTMLDetailsElement).open), false);
  assert.equal(await a.locator('#goal-progress').textContent(), '0 / 1 objectives complete');
  await a.locator('[data-kind="gearDrive"]').click();
  await a.locator('#place-center').click();
  await a.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  await a.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  const driver = await a.locator('#part-picker').inputValue();
  assert.ok(driver);
  if (!(await a.locator('#precise-panel > details').evaluate((node) => (node as HTMLDetailsElement).open)))
    await a.locator('#precise-panel > details > summary').click();
  // This mission needs an exact 80px gear separation, independent of the visible insertion centre.
  await a.locator('#precise-x').fill('480');
  await a.locator('#precise-y').fill('300');
  await a.locator('#apply-pose').click();
  await a.waitForFunction(
    () =>
      document.getElementById('pos-x')?.textContent === '480' &&
      document.getElementById('pos-y')?.textContent === '300',
  );
  await a.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  await a.locator('#precise-panel > details > summary').click();
  await selectPart(b, driver);
  await b.waitForFunction(
    () =>
      (document.getElementById('precise-x') as HTMLInputElement).value === '480' &&
      (document.getElementById('precise-y') as HTMLInputElement).value === '300',
  );
  await a.locator('#connect-selected').click();
  await selectPart(a, 'challenge-receiver');
  await a.locator('#connect-selected').click();
  await b.waitForFunction(() => document.getElementById('transmission-count')?.textContent === '1 / 1');
  await selectPart(b, driver);
  await b.locator('#move-left').click();
  await a.locator('#transmission-warning').waitFor({ state: 'visible' });
  await b.locator('#move-right').click();
  await a.locator('#transmission-warning').waitFor({ state: 'hidden' });
  await a.locator('#play').click();
  await b.locator('#victory').waitFor({ state: 'visible' });
  await a.locator('#victory').waitFor({ state: 'visible' });
  for (const page of [a, b]) {
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('kinetic-completed') ?? '[]').includes(-19));
    await page.waitForFunction(() => {
      const progress = document.getElementById('campaign-progress')?.textContent ?? '';
      return /[1-9]\d* personal completions? verified in this room/.test(progress);
    });
    assert.match((await page.locator('#campaign-progress').textContent()) ?? '', /missions? completed on this device/);
  }
  const shared = (await a.locator('#campaign-progress').textContent())?.match(/(\d+) missions? completed in this room/);
  assert.ok(shared && Number(shared[1]) > 0);
  assert.match((await b.locator('#campaign-progress').textContent()) ?? '', new RegExp(shared[0]));
  assert.equal(await a.locator('#goal-progress').textContent(), '1 / 1 objectives complete');
  assert.equal(await b.locator('#goal-progress').textContent(), '1 / 1 objectives complete');
  assert.equal(await hint.evaluate((node) => (node as HTMLDetailsElement).open), true);
  const next = a.locator('#next-level');
  assert.equal(await next.isEnabled(), true);
  a.once('dialog', (dialog) => void dialog.dismiss());
  await next.click();
  assert.equal(await a.locator('#victory').isVisible(), true);
  assert.equal(await b.locator('#victory').isVisible(), true);
  a.once('dialog', (dialog) => void dialog.accept());
  await next.click();
  await a.locator('#victory').waitFor({ state: 'hidden' });
  await b.locator('#victory').waitFor({ state: 'hidden' });
  await b.waitForFunction(() => document.getElementById('objective-title')?.textContent === 'Across the gap');
  assert.match((await b.locator('#campaign-progress').textContent()) ?? '', new RegExp(shared[0]));
}
