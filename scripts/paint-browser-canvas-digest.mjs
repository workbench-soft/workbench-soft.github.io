import assert from 'node:assert/strict';

export const digest = (page) =>
  page.locator('#image').evaluate((canvas) => {
    const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    let hash = 0;
    for (let i = 0; i < data.length; i++) hash = (hash * 31 + data[i]) | 0;
    return hash;
  });

// Waits until the pixels differ from an earlier digest.
export async function changed(page, before, message) {
  for (let i = 0; i < 100; i++) {
    const now = await digest(page);
    if (now !== before) return now;
    await page.waitForTimeout(50);
  }
  assert.fail(message);
}
