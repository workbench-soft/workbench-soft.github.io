import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { REVERSIBLE_WINCH_MISSION } from '../src/shared/machine-authored-reversible-winch.ts';
import { openCableMission } from './kinetic-cable-room-fixture.ts';

export async function winchSmoke(a: Page, b: Page) {
  const id = authoredId(AUTHORED.findIndex((puzzle) => puzzle === REVERSIBLE_WINCH_MISSION));
  await openCableMission(a, b, id, REVERSIBLE_WINCH_MISSION.level.title);
  await b.waitForFunction(() => document.getElementById('objective-title')?.textContent === 'Lower, then retrieve');
  await a.locator('[data-kind="reversibleWinch"]').click();
  await a.locator('#place-center').click();
  await a.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  await a.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  const winch = await a.locator('#part-picker').inputValue();
  assert.ok(winch);
  await openPanel(a, 'inspector', false);
  const precision = a.locator('#inspector-precision');
  if (!(await precision.evaluate((element) => (element as HTMLDetailsElement).open)))
    await precision.locator(':scope > summary').click();
  const precise = a.locator('#precise-panel > details');
  await precise.waitFor({ state: 'visible' });
  if (!(await precise.evaluate((element) => (element as HTMLDetailsElement).open)))
    await precise.locator('summary').click();
  await a.locator('#precise-x').fill('480');
  await a.locator('#precise-y').fill('100');
  await a.locator('#precise-angle').fill('0');
  await a.locator('#apply-pose').click();
  await a.waitForFunction(() => document.getElementById('pos-y')?.textContent === '100');
  for (const [from, to] of [
    [winch, 'challenge-ball'],
    ['challenge-switch', 'challenge-timer'],
    ['challenge-timer', winch],
  ]) {
    await selectPart(a, from);
    await a.locator('#connect-selected').click();
    await selectPart(a, to);
    await a.locator('#connect-selected').click();
  }
  await b.waitForFunction(() => document.getElementById('wire-count')?.textContent === '2 / 2');
  await selectPart(a, winch);
  await selectPart(b, winch);
  const properties = a.locator('#part-properties');
  if (!(await properties.evaluate((element) => (element as HTMLDetailsElement).open)))
    await properties.locator('summary').click();
  assert.match(await properties.innerText(), /70–340 px cable target/);
  await a.locator('#orbit').click();
  await a.locator('canvas.kinetic-3d').waitFor({ state: 'visible' });
  await a.locator('#orbit').click();
  await a.locator('canvas.kinetic-3d').waitFor({ state: 'hidden' });
  await a.locator('#play').click();
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
  await a.waitForFunction(() => document.getElementById('signal-state')?.textContent === 'Winch: reeling in');
  for (const page of [a, b]) {
    await page.locator('#victory').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#goal-progress').textContent(), '2 / 2 objectives complete');
  }
  await a.locator('#reset').click();
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
}
