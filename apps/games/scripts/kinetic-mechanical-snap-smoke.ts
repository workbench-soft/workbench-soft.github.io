import { selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { clearWorkshop, connected, place } from './kinetic-smoke-helpers.ts';
import { mechanicalSnapInput } from './kinetic-mechanical-snap-input.ts';

export async function mechanicalSnapSmoke(a: Page, b: Page) {
  const browser = a.context().browser();
  assert.ok(browser);
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: b.viewportSize(), isMobile: true, hasTouch: true });
  const owner = await desktop.newPage();
  const peer = await mobile.newPage();
  try {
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
    console.log('Mechanical snap: setting defaults, local isolation and reload');
    assert.equal(await owner.locator('#mechanical-snap').isChecked(), false);
    await owner.locator('#mechanical-snap').check();
    assert.equal(await peer.locator('#mechanical-snap').isChecked(), false);
    await owner.reload();
    await connected(owner);
    assert.equal(await owner.locator('#mechanical-snap').isChecked(), true);
    const anchor = await place(owner, 'gearDrive', 'Motor gear', 400, 300);
    await selectPart(owner, anchor);
    await owner.locator('#view-options').selectOption('fit-selection');
    await mechanicalSnapInput(owner, peer);
    assert.deepEqual(errors, []);
  } catch (error) {
    await mechanicalFailure([owner, peer]);
    throw error;
  } finally {
    await desktop.close();
    await mobile.close();
  }
}

async function mechanicalFailure(pages: Page[]) {
  for (const [index, page] of pages.entries()) {
    const name = index ? 'peer' : 'owner';
    try {
      const state = await page.evaluate(() => ({
        selected: (document.getElementById('part-picker') as HTMLSelectElement)?.value,
        pose: ['precise-x', 'precise-y', 'precise-angle'].map(
          (id) => (document.getElementById(id) as HTMLInputElement)?.value,
        ),
        options: Array.from(document.querySelectorAll('#part-picker option'))
          .slice(0, 20)
          .map((option) => ({ id: (option as HTMLOptionElement).value, label: option.textContent })),
        notice: document.getElementById('notice')?.textContent?.slice(0, 800),
        save: document.getElementById('save-status-panel')?.textContent?.slice(0, 800),
        status: document.getElementById('status')?.textContent,
        grid: (document.getElementById('grid-snap') as HTMLSelectElement)?.value,
        mechanical: (document.getElementById('mechanical-snap') as HTMLInputElement)?.checked,
        board: document.getElementById('board')?.getBoundingClientRect().toJSON(),
      }));
      console.log('Mechanical snap failure ' + name + ': ' + JSON.stringify(state));
      if (process.env.KINETIC_SCREENSHOT_DIR)
        await page.screenshot({
          path: process.env.KINETIC_SCREENSHOT_DIR + '/w07-mechanical-failure-' + name + '.png',
          timeout: 5000,
        });
    } catch (error) {
      console.log('Mechanical snap diagnostic unavailable for ' + name + ': ' + String(error));
    }
  }
}
