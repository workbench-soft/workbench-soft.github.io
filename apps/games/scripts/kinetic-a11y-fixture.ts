import type { Page } from 'playwright';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { fragmentReady } from './kinetic-fragment-support.ts';
import { emptyFragmentWorkshop, fragmentLink, fragmentPlace } from './kinetic-fragment-fixture-support.ts';
import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';

export async function accessibilityFixture(page: Page, watch: HistoryWatch, origin: string) {
  await page.goto(origin + '/games/kinetic/?new=1');
  await fragmentReady(page, watch);
  await emptyFragmentWorkshop(page, [watch]);
  const source = await fragmentPlace(page, [watch], 'manualSwitch', 240, 220);
  const latch = await fragmentPlace(page, [watch], 'setResetLatch', 400, 220);
  const ball = await fragmentPlace(page, [watch], 'ball', 560, 320);
  await fragmentLink(page, [watch], source, latch, 'SET');
  await selectPart(page, ball);
  await openPanel(page, 'library');
  await page.locator('#parts-search').fill('Ball');
  for (const name of ['library', 'inspector']) {
    if ((await page.locator('#toggle-' + name).getAttribute('aria-expanded')) === 'true')
      await page.locator('#close-' + name).click();
  }
  return { source, latch, ball };
}
