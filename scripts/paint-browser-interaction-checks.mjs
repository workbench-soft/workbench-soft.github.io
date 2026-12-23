import assert from 'node:assert/strict';

export async function verifyPaintInteractionChecks(page, audit) {
  const stage = page.locator('#stage');
  await stage.focus();
  assert.equal(await page.locator('[data-tool="eraser"]').getAttribute('aria-keyshortcuts'), 'E');
  await page.keyboard.press('e');
  assert.equal(await page.locator('[data-tool="eraser"]').getAttribute('aria-pressed'), 'true');
  await page.locator('#size').focus();
  await page.keyboard.press('b');
  assert.equal(await page.locator('[data-tool="eraser"]').getAttribute('aria-pressed'), 'true');
  await stage.focus();
  await page.keyboard.press('b');
  const box = await stage.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.evaluate(() => (window.paintWrites = []));
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 45, y, { steps: 15 });
  await page.mouse.up();
  const result = await page.evaluate(() => {
    const canvas = document.getElementById('image');
    const pixel = [...canvas.getContext('2d').getImageData(480, 300, 1, 1).data];
    return { pixel, writes: window.paintWrites };
  });
  assert.notDeepEqual(result.pixel, [255, 255, 255, 255], 'stroke rendered');
  assert.ok(result.writes.length > 0 && Math.max(...result.writes) < (960 * 600) / 4, 'dirty rectangle writes');
  await page.locator('#undo').click();
  const restored = await page.evaluate(() => [
    ...document.getElementById('image').getContext('2d').getImageData(480, 300, 1, 1).data,
  ]);
  assert.deepEqual(restored, [255, 255, 255, 255], 'undo restores exact pixels');
  await page.locator('#redo').click();
  await page.locator('#upscale').click();
  await audit('AI upscale dialog');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#upscaleDialog').isVisible(), false);
  await page.locator('#save').click();
  await audit('Export dialog');
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 375, height: 667 });
  await page.locator('#recentFiles').click();
  assert.ok(
    await page.locator('#recoveryPanel').evaluate((dialog) => dialog.getBoundingClientRect().right <= innerWidth),
  );
  await page.keyboard.press('Escape');
  await page.locator('#upscale').click();
  assert.ok(
    await page.locator('#upscaleDialog').evaluate((dialog) => dialog.scrollWidth <= dialog.clientWidth + 1),
    'mobile dialog reflows',
  );
  await page.keyboard.press('Escape');
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'mobile page has no horizontal overflow',
  );
}
