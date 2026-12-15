import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { deleteSmoke } from './kinetic-delete-smoke.ts';
import { expectGroup, groupPoint, resetGroupView, selectGroup } from './kinetic-group-support.ts';
import { localGroupSnapshot, placeLocalGear } from './kinetic-local-group-support.ts';
import { localReady, localSaved, newLocalProject } from './kinetic-local-project-support.ts';
import { closePanels, openPanel } from './kinetic-panel-smoke-support.ts';

export async function savedGroupsSmoke(browser: Browser, origin: string) {
  const context = await browser.newContext({
    acceptDownloads: true,
    hasTouch: true,
    viewport: { width: 1280, height: 800 },
  });
  try {
    const page = await context.newPage();
    await page.goto(new URL('/games/kinetic/?draft=invalid', origin).href);
    await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Local project unavailable');
    await newLocalProject(page, 'Saved groups');
    const motor = await placeLocalGear(page, 'gearDrive', 'Motor gear', 400);
    const gear = await placeLocalGear(page, 'gearSmall', 'Small gear', 456);
    const before = await localGroupSnapshot(page);
    const motorPart = before.design.parts.find(({ id }) => id === motor);
    assert.ok(motorPart);
    await selectGroup(page, [motor, gear]);
    await resetGroupView(page);

    const point = await groupPoint(page, motorPart);
    const menu = page.locator('#group-context-menu');
    await page.mouse.move(point.x, point.y);
    await page.mouse.down({ button: 'right' });
    await page.mouse.move(point.x + 30, point.y + 20, { steps: 6 });
    await page.mouse.up({ button: 'right' });
    assert.equal(await menu.isVisible(), false, 'A right drag keeps the camera gesture');
    await resetGroupView(page);

    await page.mouse.click(point.x, point.y, { button: 'right' });
    await menu.getByRole('menuitem', { name: 'Group selection' }).press('Enter');
    await localSaved(page);
    const created = await localGroupSnapshot(page);
    const group = created.design.groups?.[0];
    assert.ok(group);
    assert.deepEqual(group.members, [motor, gear]);
    await resetGroupView(page);
    await page.keyboard.down('Alt');
    await page.mouse.click(point.x, point.y);
    await page.keyboard.up('Alt');
    await expectGroup(page, [motor]);
    await page.locator('#clear-selection').click();
    await page.mouse.click(point.x, point.y);
    await expectGroup(page, [motor, gear]);
    await page.mouse.click(point.x, point.y, { button: 'right' });
    const ungroup = menu.getByRole('menuitem', { name: 'Ungroup' });
    await ungroup.waitFor({ state: 'visible' });
    await ungroup.press('Escape');
    await menu.waitFor({ state: 'hidden' });
    await page.locator('#board').press('ArrowRight');
    await localSaved(page);
    const moved = await localGroupSnapshot(page);
    assert.equal(moved.rev, created.rev + 1);
    assert.deepEqual(
      moved.design.parts,
      created.design.parts.map((part) => (group.members.includes(part.id) ? { ...part, x: part.x + 10 } : part)),
    );

    await page.reload();
    await localReady(page);
    await openPanel(page, 'inspector');
    await page.setViewportSize({ width: 390, height: 844 });
    await openPanel(page, 'inspector');
    await page.locator('#saved-groups-picker').selectOption(group.id);
    await expectGroup(page, [motor, gear]);
    await page.locator('#saved-group-member').selectOption(gear);
    await expectGroup(page, [gear]);
    const precision = page.locator('#precise-panel details');
    if ((await precision.getAttribute('open')) === null) await precision.locator('summary').click();
    await page.locator('#precise-x').fill('480');
    await page.locator('#apply-pose').tap();
    await localSaved(page);
    const individual = await localGroupSnapshot(page);
    assert.deepEqual(
      individual.design.parts,
      moved.design.parts.map((part) => (part.id === gear ? { ...part, x: 480 } : part)),
    );
    assert.deepEqual(individual.design.groups, [group]);

    await closePanels(page);
    await page.locator('#board').focus();
    await page.keyboard.press('Shift+F10');
    await menu.getByRole('menuitem', { name: 'Ungroup' }).press('Enter');
    await localSaved(page);
    const ungrouped = await localGroupSnapshot(page);
    assert.equal(ungrouped.design.groups, undefined);
    assert.deepEqual(ungrouped.design.parts, individual.design.parts);
    console.log(
      'Saved groups: right-click group, camera drag, reload, batch transform, member edit and keyboard ungroup',
    );
    await deleteSmoke(page, motor, gear);
  } finally {
    await context.close();
  }
}
