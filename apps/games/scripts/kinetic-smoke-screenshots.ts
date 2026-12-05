import { selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Page } from 'playwright';

export async function pneumaticScreenshots(a: Page, b: Page, piston: string) {
  const directory = process.env.KINETIC_SCREENSHOT_DIR;
  if (!directory) return;
  await mkdir(directory, { recursive: true });
  for (const page of [a, b]) {
    const invitations = page.locator('#private-invitations');
    if ((await invitations.count()) && (await invitations.getAttribute('open')) !== null)
      await invitations.locator('summary').click();
    assert.equal(await page.getByLabel('Invitation link').isVisible(), false);
    await selectPart(page, piston);
    await page.locator('#signal-state').scrollIntoViewIfNeeded();
  }
  if ((await a.locator('#orbit').getAttribute('aria-pressed')) === 'true') await a.locator('#orbit').click();
  await a.screenshot({ path: join(directory, 'w04-pneumatic-desktop-2d.png'), fullPage: true });
  await a.locator('#orbit').click();
  await a.locator('canvas.kinetic-3d').waitFor({ state: 'visible' });
  await a.screenshot({ path: join(directory, 'w04-pneumatic-desktop-3d.png'), fullPage: true });
  await a.locator('#orbit').click();
  await b.screenshot({ path: join(directory, 'w04-pneumatic-mobile-viewer.png'), fullPage: true });
}
