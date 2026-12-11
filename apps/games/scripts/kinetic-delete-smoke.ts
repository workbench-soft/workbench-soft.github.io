import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { groupPoint, resetGroupView, selectGroup } from './kinetic-group-support.ts';
import { localGroupSnapshot } from './kinetic-local-group-support.ts';
import { localSaved } from './kinetic-local-project-support.ts';
import { closePanels } from './kinetic-panel-smoke-support.ts';

export async function deleteSmoke(page: Page, motor: string, gear: string) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const before = await localGroupSnapshot(page);
  const part = before.design.parts.find(({ id }) => id === motor)!;
  const board = page.locator('#board');
  const menu = page.locator('#group-context-menu');
  const remove = menu.getByRole('menuitem', { name: 'Delete', exact: true });
  await selectGroup(page, [gear]);
  await resetGroupView(page);
  const point = await groupPoint(page, part);
  await page.mouse.click(point.x, point.y, { button: 'right' });
  await remove.waitFor({ state: 'visible' });
  assert.equal(await remove.evaluate((node) => node === document.activeElement), true);
  await remove.press('Enter');
  const singleDeleted = await localGroupSnapshot(page);
  assert.equal(singleDeleted.rev, before.rev + 1);
  assert.deepEqual(
    singleDeleted.design.parts,
    before.design.parts.filter(({ id }) => id !== motor),
  );
  await closePanels(page);
  await board.press('Control+z');
  assert.deepEqual((await localGroupSnapshot(page)).design, before.design);

  await selectGroup(page, [motor, gear]);
  await resetGroupView(page);
  await page.mouse.click(point.x, point.y, { button: 'right' });
  await remove.press('ArrowDown');
  assert.equal(
    await menu.getByRole('menuitem', { name: 'Group selection' }).evaluate((node) => node === document.activeElement),
    true,
  );
  await page.keyboard.press('Enter');
  const grouped = await localGroupSnapshot(page);
  assert.equal(grouped.design.groups?.length, 1);
  const withoutGroup = { ...before.design, parts: before.design.parts.filter(({ id }) => id !== motor && id !== gear) };

  await resetGroupView(page);
  await page.mouse.click(point.x, point.y, { button: 'right' });
  await remove.click();
  assert.deepEqual((await localGroupSnapshot(page)).design, withoutGroup);
  await closePanels(page);
  await page.locator('#history-undo').click();
  assert.deepEqual((await localGroupSnapshot(page)).design, grouped.design);

  await resetGroupView(page);
  await page.mouse.click(point.x, point.y);
  await board.press('Delete');
  await localSaved(page);
  assert.deepEqual((await localGroupSnapshot(page)).design, withoutGroup);
  await closePanels(page);
  await board.press('Control+z');
  assert.deepEqual((await localGroupSnapshot(page)).design, grouped.design);
  console.log('Delete: unselected part, saved group, keyboard and exact local undo');
}
