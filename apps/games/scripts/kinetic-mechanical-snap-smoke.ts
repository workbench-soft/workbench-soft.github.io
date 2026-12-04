import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { clearWorkshop, connected, place } from './kinetic-smoke-helpers.ts';
import { mechanicalSnapInput } from './kinetic-mechanical-snap-input.ts';

export async function mechanicalSnapSmoke(a: Page, b: Page) {
  const browser = a.context().browser();
  assert.ok(browser);
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: b.viewportSize(), isMobile: true, hasTouch: true });
  try {
    const owner = await desktop.newPage();
    const peer = await mobile.newPage();
    const errors: string[] = [];
    for (const page of [owner, peer]) page.on('pageerror', (error) => errors.push(error.message));
    await owner.goto(new URL('/games/kinetic/?new=1', a.url()).href);
    await connected(owner);
    await peer.goto(owner.url());
    await connected(peer);
    owner.once('dialog', (dialog) => void dialog.accept());
    await owner.locator('#level').selectOption('-1');
    await peer.waitForFunction(() => (document.getElementById('level') as HTMLSelectElement).value === '-1');
    await clearWorkshop(owner);
    assert.equal(await owner.locator('#mechanical-snap').isChecked(), false);
    await owner.locator('#mechanical-snap').check();
    assert.equal(await peer.locator('#mechanical-snap').isChecked(), false);
    await owner.reload();
    await connected(owner);
    assert.equal(await owner.locator('#mechanical-snap').isChecked(), true);
    const anchor = await place(owner, 'gearDrive', 'Motor gear', 400, 300);
    await owner.locator('#part-picker').selectOption(anchor);
    await owner.locator('#view-options').selectOption('fit-selection');
    await mechanicalSnapInput(owner, peer);
    assert.deepEqual(errors, []);
  } finally {
    await desktop.close();
    await mobile.close();
  }
}
