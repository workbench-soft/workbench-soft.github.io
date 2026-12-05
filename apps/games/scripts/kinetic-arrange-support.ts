import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { ArrangeOperation } from '../src/shared/machine-arrange-command.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historyReady } from './kinetic-history-support.ts';
import { assertArrangement } from './kinetic-arrange-shape.ts';

export async function openArrange(page: Page) {
  await openPanel(page, 'inspector');
  const toggle = page.locator('#toggle-inspector');
  const body = page.locator('#inspector-panel .panel-body');
  if (!(await body.isVisible())) {
    // A breakpoint can preserve the expanded attribute while the compact sheet is closed.
    await toggle.click();
    if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
    await body.waitFor({ state: 'visible' });
  }
  const panel = page.locator('#arrange-options');
  if ((await panel.getAttribute('open')) === null) await panel.locator('summary').click();
}

export async function arrangeReady(page: Page, watch: HistoryWatch) {
  await historyReady(page, watch);
  assert.ok(historyState(watch).editCapabilities?.includes('arrange-parts'));
}

export async function arrangeCommit(
  page: Page,
  watches: HistoryWatch[],
  ids: string[],
  operation: ArrangeOperation,
  action: () => Promise<unknown>,
) {
  // Stay below the existing per-author edit quota even on a very fast local Worker.
  await page.waitForTimeout(150);
  const before = historyState(watches[0]).design;
  // Compare authoritative peer snapshots exactly; cross-runtime trigonometry uses geometric tolerance below.
  const result = await historyCommit(page, watches, action, undefined, 'arrange-parts');
  assert.deepEqual(result.command.edit?.operation, operation);
  assert.deepEqual(
    result.command.edit?.bases?.toSorted((a, b) => a.id.localeCompare(b.id)),
    before.parts.filter((part) => ids.includes(part.id)).toSorted((a, b) => a.id.localeCompare(b.id)),
  );
  assertArrangement(before, result.after.design, ids, operation);
  return result;
}

export async function arrangeShot(page: Page, name: string) {
  if (process.env.KINETIC_SCREENSHOT_DIR) {
    await page.waitForTimeout(350);
    await page.screenshot({ path: process.env.KINETIC_SCREENSHOT_DIR + '/w07-arrange-' + name + '.png' });
  }
}
