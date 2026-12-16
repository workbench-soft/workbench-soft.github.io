import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { paint, visibleControl } from './kinetic-panel-smoke-support.ts';
import { localRunDraft } from './kinetic-run-storage-support.ts';

export async function verifyMissionResetLayout(page: Page, moved: Awaited<ReturnType<typeof localRunDraft>>) {
  const original = page.viewportSize();
  assert.ok(original);
  const reset = page.locator('#reset-mission');
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await paint(page);
    await visibleControl(page, reset);
    await visibleControl(page, page.locator('#play'));
    const boxes = await Promise.all(
      ['#reset-mission', '#notice', '#transport-panel'].map((selector) => page.locator(selector).boundingBox()),
    );
    for (const [i, box] of boxes.entries()) {
      assert.ok(box);
      for (const other of boxes.slice(i + 1)) {
        assert.ok(other);
        const gap = Math.max(
          other.x - box.x - box.width,
          box.x - other.x - other.width,
          other.y - box.y - box.height,
          box.y - other.y - other.height,
        );
        assert.ok(gap >= 7.99, `KUX11 ${width}×${height} reset, notice and transport gap: ${gap}px`);
      }
    }
  }
  await page.setViewportSize(original);
  await paint(page);
  const dialog = page.waitForEvent('dialog');
  const tap = reset.tap();
  const confirmation = await dialog;
  await confirmation.dismiss();
  await tap;
  assert.equal(confirmation.type(), 'confirm');
  assert.deepEqual(await localRunDraft(page), moved, 'Cancelling a mission reset preserves the saved design');
}
