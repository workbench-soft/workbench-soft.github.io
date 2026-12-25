import assert from 'node:assert/strict';

export async function verifyToolAudits(page, audit) {
  await page.locator('#recentFiles').click();
  await audit('Recent files dialog');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#recoveryPanel').isVisible(), false);
  await page.locator('[data-tool="smart"]').click();
  await audit('Smart selection');
  await page.locator('[data-tool="transform"]').click();
  await audit('Move tool');
  await page.locator('[data-tool="brush"]').click();
}
