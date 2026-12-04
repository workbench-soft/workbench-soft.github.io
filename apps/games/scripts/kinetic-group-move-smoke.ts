import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { atomicTranslation, latest, type GroupWatch } from './kinetic-group-observer.ts';
import { dragGroup, expectGroup, groupPoint, groupShot, resetGroupView, selectGroup } from './kinetic-group-support.ts';

export async function groupMoveSmoke(page: Page, watches: GroupWatch[], ids: string[]) {
  const pair = ids.slice(0, 2);
  await selectGroup(page, pair);
  await resetGroupView(page);
  console.log('Group translation: one durable command, one revision and intact internal link');
  const driver = latest(watches[0]).design.parts.find((part) => part.id === pair[0])!;
  const from = await groupPoint(page, driver);
  const to = await groupPoint(page, { x: driver.x + 30, y: driver.y + 20 });
  await atomicTranslation(watches, pair, () => dragGroup(page, from, to));
  const moved = latest(watches[0]).design.parts.find((part) => part.id === driver.id)!;
  assert.ok(
    Math.abs(moved.x - driver.x - 30) < 2 && Math.abs(moved.y - driver.y - 20) < 2,
    'Native drag follows the intended world delta',
  );
  await expectGroup(page, pair);
  await atomicTranslation(watches, pair, () => page.locator('#board').press('ArrowRight'), { dx: 10, dy: 0 });
  await atomicTranslation(watches, pair, () => page.locator('#board').press('Shift+ArrowUp'), { dx: 0, dy: -1 });
  await expectGroup(page, pair);
  for (const id of ['rotate-left', 'rotate-right', 'precise-x', 'apply-pose', 'connect-selected'])
    assert.equal(await page.locator('#' + id).isDisabled(), true, id + ' is unavailable for a group');
  const baseline = watches[0].edits.length;
  await page.locator('#board').press('r');
  assert.equal(watches[0].edits.length, baseline, 'Single-part shortcuts cannot bypass group guards');
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  for (const id of ['duplicate', 'delete'])
    assert.equal(await page.locator('#' + id).isEnabled(), true, id + ' supports the complete group');
  await groupShot(page, 'atomic-translation');
}
