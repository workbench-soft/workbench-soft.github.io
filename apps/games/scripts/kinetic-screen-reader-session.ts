import assert from 'node:assert/strict';
import { chromium, type Page } from 'playwright';
import { screenReader } from './kinetic-screen-reader-driver.ts';
import { readerSteps } from './kinetic-screen-reader-steps.ts';

const { SCREEN_READER, CHROMIUM, KINETIC_SCREENSHOT_DIR } = process.env;
const origin = process.env.KINETIC_TEST_ORIGIN ?? 'https://games.workbench-soft.com';

/** Opens the menu, plays the scenario with the reader, and fails on anything it did not say. It opens no room. */
export async function withReader(
  scenario: string,
  play: (page: Page, steps: ReturnType<typeof readerSteps>) => Promise<void>,
) {
  const browser = await chromium.launch({ headless: !SCREEN_READER, executablePath: CHROMIUM });
  const page = await (await browser.newContext({ viewport: { width: 1200, height: 700 } })).newPage();
  page.setDefaultTimeout(20_000);
  await page.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false }));
  await page.goto(origin + '/games/kinetic/?lang=en');
  await page.locator('[data-menu-mode="campaigns"]').waitFor();
  const reader = await screenReader(SCREEN_READER, page);
  const steps = readerSteps(page, reader, SCREEN_READER);
  try {
    await play(page, steps);
    const { missing } = steps;
    console.log('KINETIC_SCREEN_READER', JSON.stringify({ reader: SCREEN_READER ?? 'none', scenario, missing }));
    assert.deepEqual(missing, [], 'The reader says each name, kind and result');
  } catch (error) {
    if (KINETIC_SCREENSHOT_DIR) await page.screenshot({ path: `${KINETIC_SCREENSHOT_DIR}/screen-reader.png` });
    throw error;
  } finally {
    await reader.stop();
    await browser.close();
  }
}
