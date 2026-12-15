import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import type { Locator, Page } from 'playwright';
import { openPanel, selectPart, visibleControl } from './kinetic-panel-smoke-support.ts';
import { historyCommit } from './kinetic-history-support.ts';
import type { HistoryWatch } from './kinetic-history-observer.ts';

export async function previewKind(page: Page, kind: string, angle?: string) {
  await openPanel(page, 'library');
  await page.locator('#parts-search').fill('');
  await page.locator('[data-kind="' + kind + '"]').click();
  await openPanel(page, 'inspector');
  if (angle !== undefined) await page.locator('#placement-angle').fill(angle);
}

export async function placementTarget(page: Page, control: Locator) {
  await control.scrollIntoViewIfNeeded();
  await visibleControl(page, control);
  const box = await control.boundingBox();
  assert.ok(box && box.width >= 44 && box.height >= 44, 'Placement has a native 44px target: ' + control);
}

export async function placedAction(
  page: Page,
  watches: HistoryWatch[],
  action: () => Promise<unknown>,
  kind: string,
  degrees: number,
) {
  const { before, after, command } = await historyCommit(page, watches, action, undefined, 'put');
  const part = command.edit?.part;
  assert.ok(part);
  assert.equal(part.kind, kind);
  assert.ok(Math.abs(part.a - (degrees * Math.PI) / 180) < 1e-9, 'The preview angle is the committed angle');
  assert.equal(after.design.parts.length, before.design.parts.length + 1);
  assert.deepEqual(
    after.design.parts.find((item) => item.id === part.id),
    part,
  );
  await page.waitForFunction(
    (id) => (document.getElementById('part-picker') as HTMLSelectElement)?.value === id,
    part.id,
  );
  return part;
}

export async function placementShot(page: Page, name: string) {
  const directory = process.env.KINETIC_SCREENSHOT_DIR;
  if (!directory) return;
  await mkdir(directory, { recursive: true });
  await page.waitForTimeout(350);
  await page.screenshot({ path: directory + '/w07-placement-preview-' + name + '.png' });
}

/** Remove the probe after an independent placement check, observing its durable receipt. */
export async function removePlacementProbe(page: Page, watches: HistoryWatch[], id: string) {
  await page.locator('#board').press('Escape');
  await openPanel(page, 'inspector');
  await selectPart(page, id);
  await historyCommit(page, watches, () => page.locator('#delete').click(), undefined, 'delete-parts');
}
