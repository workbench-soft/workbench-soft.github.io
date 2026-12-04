import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { renderedBoard } from './kinetic-camera-support.ts';
import { latest, type GroupWatch } from './kinetic-group-observer.ts';
import { dragGroup, expectGroup, groupPoint, groupShot, resetGroupView, selectGroup } from './kinetic-group-support.ts';

export async function groupCameraSmoke(page: Page, watch: GroupWatch, ids: string[]) {
  const [driver, gear, spare] = ids;
  const parts = latest(watch).design.parts;
  const baseline = watch.edits.length;
  console.log('Group camera: Fit selection includes every member');
  await selectGroup(page, ids);
  await resetGroupView(page);
  await page.locator('#view-options').selectOption('fit-selection');
  await groupShot(page, 'fit-selection');
  const far = await groupPoint(
    page,
    parts.find((part) => part.id === spare)!,
    false,
    parts,
  );
  await page.keyboard.down('Shift');
  await page.mouse.click(far.x, far.y);
  await page.keyboard.up('Shift');
  await expectGroup(page, [driver, gear]);

  console.log('Group camera: Shift selection and projected marquee in 3D');
  await page.locator('#orbit').click();
  await resetGroupView(page);
  await selectGroup(page, [driver]);
  const target = await groupPoint(
    page,
    parts.find((part) => part.id === gear)!,
    true,
  );
  await page.keyboard.down('Shift');
  await page.mouse.click(target.x, target.y);
  await page.keyboard.up('Shift');
  await expectGroup(page, [driver, gear]);
  await selectGroup(page, [spare]);
  await dragGroup(
    page,
    await groupPoint(page, { x: 345, y: 245 }, true),
    await groupPoint(page, { x: 505, y: 355 }, true),
  );
  await expectGroup(page, [driver, gear]);
  await selectGroup(page, [driver]);
  await dragGroup(
    page,
    await groupPoint(page, { x: 440, y: 260 }, true),
    await groupPoint(page, { x: 500, y: 340 }, true),
    true,
  );
  await expectGroup(page, [driver, gear]);
  await groupShot(page, 'projected-selection');

  console.log('Group camera: right drag and Pan tool retain orbit access');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const start = await groupPoint(page, { x: 600, y: 180 }, true);
  const before = await renderedBoard(page);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(start.x + 65, start.y + 30, { steps: 6 });
  await page.mouse.up({ button: 'right' });
  assert.notEqual(await renderedBoard(page), before, 'Right drag still changes the 3D view');
  await expectGroup(page, [driver, gear]);
  await resetGroupView(page);
  await page.locator('#board').press('h');
  assert.equal(await page.locator('#pan').getAttribute('aria-pressed'), 'true');
  await dragGroup(page, start, { x: start.x - 40, y: start.y + 20 });
  await expectGroup(page, [driver, gear]);
  await page.locator('#orbit').click();
  await resetGroupView(page);
  await page.locator('#pan').click();
  const pan = await groupPoint(page, { x: 600, y: 180 });
  await dragGroup(page, pan, { x: pan.x + 45, y: pan.y + 20 });
  await expectGroup(page, [driver, gear]);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await resetGroupView(page);
  assert.equal(watch.edits.length, baseline, 'Fit, orbit and pan never alter the group');
}
