import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';

// Call in a disposable room with one available part. This intentionally includes transport latency.
export async function libraryInventoryProfile(page: Page, kind: string) {
  await openPanel(page, 'library');
  const tile = page.locator('[data-kind="' + kind + '"]');
  assert.equal(await tile.isEnabled(), true, 'The profiling fixture has an available part');
  const stock = tile.locator('[data-stock]');
  const before = await stock.textContent();
  const original = await tile.elementHandle();
  await tile.click();
  await openPanel(page, 'inspector');
  const start = performance.now();
  await page.locator('#place-center').click();
  await page.waitForFunction(
    ({ selected, previous }) =>
      document.querySelector('[data-kind="' + selected + '"] [data-stock]')?.textContent !== previous,
    { selected: kind, previous: before },
  );
  await paint(page);
  const placementToInventoryPaintMs = performance.now() - start;
  assert.equal(await tile.evaluate((node, prior) => node === prior, original), true, 'Inventory retains the tile');
  await original?.dispose();
  return { kind, before, after: await stock.textContent(), placementToInventoryPaintMs, includesTransport: true };
}
