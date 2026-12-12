import type { Page } from 'playwright';
import { historyView, type HistoryWatch } from './kinetic-history-observer.ts';
import { fragmentReady } from './kinetic-fragment-support.ts';
import { emptyFragmentWorkshop, fragmentLink, fragmentPlace } from './kinetic-fragment-fixture-support.ts';
import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';
import { accessibilityObservations } from './kinetic-a11y-evidence.ts';

export async function accessibilityFixture(page: Page, watch: HistoryWatch, origin: string) {
  // A free workshop opens only from the main menu, as a new private room.
  await page.goto(origin + '/games/kinetic/');
  await page.locator('[data-menu-mode="workshop"]').click();
  await page.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true);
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
  const ids = { source, latch, ball };
  accessibilityObservations.push({
    check: 'native-editor-fixture',
    url: page.url(),
    actorId: historyView(watch).actorId,
    ids,
  });
  return ids;
}
