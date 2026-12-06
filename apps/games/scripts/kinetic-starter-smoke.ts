import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';

export async function starterSmoke(browser: Browser, origin: string) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  try {
    await page.goto(origin + '/games/kinetic/?new=1');
    await connected(page);
    await page.locator('#tutorial-help').click();
    await page.locator('.starter-example-grid button').first().click();
    await page.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true);
    await connected(page);
    const hint = page.locator('.starter-hint');
    await hint.waitFor({ state: 'visible' });
    assert.match(await hint.textContent() ?? '', /ball|ramp/i);
    await hint.locator('button.primary').click();
    await hint.waitFor({ state: 'detached' });
    await page.waitForFunction(() => !(document.getElementById('pause') as HTMLButtonElement)?.disabled);
    await page.locator('#reset').click();
    await page.locator('#tutorial-help').click();
    const sampleRoom = new URL(page.url()).searchParams.get('room');
    await page.locator('.starter-mode-grid [data-mode="blank"]').click();
    await page.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true && url.searchParams.get('room') !== sampleRoom);
    await connected(page);
    await page.locator('.starter-hint').waitFor({ state: 'visible' });
    assert.match(await page.locator('.starter-hint').textContent() ?? '', /part|workshop/i);
  } finally {
    await context.close();
  }
}
