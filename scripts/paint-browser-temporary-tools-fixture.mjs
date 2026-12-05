import assert from 'node:assert/strict';

export async function expectTemporaryTool(page, tool) {
  await page.waitForFunction(
    (name) => document.querySelector(`[data-tool="${name}"]`)?.getAttribute('aria-pressed') === 'true',
    tool,
  );
  const pressed = await page
    .locator('[data-tool][aria-pressed="true"]')
    .evaluateAll((nodes) => nodes.map((node) => node.dataset.tool));
  assert.deepEqual(pressed, [tool], 'Exactly the expected tool is selected');
}

export async function temporaryPoint(page, x = 300, y = 200) {
  const box = await page.locator('#stage').boundingBox();
  const size = await page.locator('#image').evaluate((canvas) => ({ w: canvas.width, h: canvas.height }));
  return { x: box.x + (x * box.width) / size.w, y: box.y + (y * box.height) / size.h };
}

export async function expectTemporaryArtwork(page, original, message) {
  assert.equal(await page.locator('#image').evaluate((canvas) => canvas.toDataURL()), original, message);
  assert.equal(await page.locator('#undo').isDisabled(), true, 'No uncommitted gesture enters history');
}
