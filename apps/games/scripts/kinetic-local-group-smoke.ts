import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { localReady, localSaved, newLocalProject } from './kinetic-local-project-support.ts';
import { selectPart, paint, openPanel } from './kinetic-panel-smoke-support.ts';
import { groupIds, expectGroup, selectGroup } from './kinetic-group-support.ts';
import {
  localGroupSnapshot,
  placeLocalGear,
  assertLocalGroupCopy,
  restoreLocalGroup,
} from './kinetic-local-group-support.ts';

export async function localGroupSmoke(source: Page) {
  const context = await source
    .context()
    .browser()!
    .newContext({
      acceptDownloads: true,
      viewport: { width: 1280, height: 800 },
      hasTouch: true,
    });
  try {
    const page = await context.newPage();
    const sockets: string[] = [],
      errors: string[] = [];
    page.on('websocket', (socket) => sockets.push(socket.url()));
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(new URL('/games/kinetic/?draft=invalid', source.url()).href);
    await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Local project unavailable');
    await newLocalProject(page, 'Group action acceptance');
    console.log(
      'Local groups: public gear construction, one saved revision per Duplicate/Delete and revision recovery',
    );
    const driver = await placeLocalGear(page, 'gearDrive', 'Motor gear', 400);
    const gear = await placeLocalGear(page, 'gearSmall', 'Small gear', 456);
    const external = await placeLocalGear(page, 'gearLarge', 'Large gear', 528);
    await selectPart(page, driver);
    await page.locator('#part-setting').fill('2');
    await page.locator('#part-settings-panel form').first().getByRole('button', { name: 'Apply setting' }).click();
    await localSaved(page);
    for (const [from, to] of [
      [driver, gear],
      [gear, external],
    ]) {
      await selectPart(page, from);
      await page.locator('#connect-selected').click();
      await selectPart(page, to);
      await page.locator('#connect-selected').click();
      await localSaved(page);
    }
    const before = await localGroupSnapshot(page);
    assert.equal(before.design.links.length, 2);
    assert.equal(before.design.parts.find((part) => part.id === driver)?.driveSpeed, 2);
    await selectGroup(page, [driver, gear]);
    await page.locator('#duplicate').press('Space');
    await localSaved(page);
    const copies = await groupIds(page);
    const duplicated = await localGroupSnapshot(page);
    assert.equal(duplicated.rev, before.rev + 1, 'A complete local group copy is one revision');
    assertLocalGroupCopy(before.design, duplicated.design, [driver, gear], copies);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('.studio-layout[data-layout="compact"]').waitFor();
    await paint(page);
    await selectGroup(page, copies);
    await page.locator('#delete').tap();
    await localSaved(page);
    await expectGroup(page, []);
    const deleted = await localGroupSnapshot(page);
    assert.equal(deleted.rev, duplicated.rev + 1, 'A complete local group deletion is one revision');
    assert.deepEqual(deleted.design, before.design);

    await restoreLocalGroup(page, duplicated.rev, duplicated.design.parts.length);
    const restored = await localGroupSnapshot(page);
    assert.equal(restored.rev, deleted.rev + 1, 'Restoring the saved copy creates one new revision');
    assert.deepEqual(restored.design, duplicated.design, 'Saved revision recovery preserves exact group and link IDs');
    const address = page.url();
    await page.reload();
    await localReady(page);
    await openPanel(page, 'inspector');
    await localSaved(page);
    assert.equal(page.url(), address);
    assert.deepEqual(
      await localGroupSnapshot(page),
      restored,
      'Reload preserves the saved group without a second mutation',
    );
    await selectGroup(page, copies);
    await expectGroup(page, copies);
    if (process.env.KINETIC_SCREENSHOT_DIR)
      await page.screenshot({ path: process.env.KINETIC_SCREENSHOT_DIR + '/w07-local-group-recovered.png' });
    assert.deepEqual(
      sockets,
      [],
      'Local group creation, edits, saved revision recovery and reload never open room sockets',
    );
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}
