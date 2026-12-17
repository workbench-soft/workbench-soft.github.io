import assert from 'node:assert/strict';

// Runs on the mounted session page, with a fresh fixture fitted at 100%.
export async function verifyLiquifyKeyboardBrush(page) {
  const host = page.locator('main');
  const outline = page.locator('[data-liquify-outline]');
  const matches = (name) => page.evaluate((method) => sessionFixture[method](), name);
  await page.mouse.move(600, 400);
  await host.evaluate((element) => (element.tabIndex = 0));
  assert.equal(await outline.isVisible(), false);
  await host.focus();
  const start = await outline.boundingBox();
  assert.ok(Math.abs(start.width - 64) < 1, 'The outline shows the brush size at image scale');
  await page.keyboard.press('ArrowLeft');
  const moved = await outline.boundingBox();
  assert.ok(Math.abs(start.x - moved.x - 8) < 1, 'An arrow key moves the brush by an eighth of its size');
  assert.equal(await matches('matchesOriginal'), true);

  await page.keyboard.press('Space');
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.press('Escape');
  assert.equal(await matches('matchesOriginal'), true, 'Escape discards the stroke');

  await page.keyboard.press('Space');
  await page.keyboard.press('Shift+ArrowLeft');
  await page.keyboard.press('Space');
  assert.equal(await matches('matchesOriginal'), false);
  await page.evaluate(() => {
    sessionFixture.remember();
  });
  await page.keyboard.press('ArrowRight');
  assert.equal(await matches('matchesFinished'), true, 'Moving the brush after a stroke does not paint');

  await page.keyboard.press('Enter');
  await page.keyboard.press('Shift+ArrowRight');
  await page.locator('#before').focus();
  assert.equal(await matches('matchesFinished'), false, 'Leaving the preview keeps the stroke');
  assert.equal(await outline.isVisible(), false);

  await host.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press('+');
  for (let i = 0; i < 6; i++) await page.keyboard.press('Shift+ArrowLeft');
  const view = await host.boundingBox();
  const ring = await outline.boundingBox();
  const center = ring.x + ring.width / 2;
  assert.ok(center >= view.x && center <= view.x + view.width, 'The view follows the brush');
  await page.keyboard.press('0');
  await page.locator('#cancel').click();
  assert.equal(await outline.count(), 0);
}
