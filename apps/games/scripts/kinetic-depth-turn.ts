import type { Page } from 'playwright';

// What the editor shows while the depth smoke waits for a keyboard turn.
const state = (page: Page) =>
  page.evaluate(() => {
    return {
      yaw: (document.getElementById('spatial-yaw') as HTMLInputElement | null)?.value,
      roll: (document.getElementById('spatial-roll') as HTMLInputElement | null)?.value,
      focus: document.activeElement?.id,
      notice: document.getElementById('notice')?.textContent,
      save: document.getElementById('save-status')?.dataset.status,
      placing: !!document.getElementById('placement-cancel'),
      pose: document.getElementById('spatial-pose-summary')?.textContent,
    };
  });

// Presses a turn key on the board and waits for the yaw field to read `yaw`.
// On a timeout it prints the editor state and saves a screenshot for the CI evidence.
export async function turnTo(page: Page, key: string, yaw: number) {
  await page.locator('#board').focus();
  const before = await state(page);
  await page.keyboard.press(key);
  try {
    await page.waitForFunction(
      (v) => Math.abs(Number((document.getElementById('spatial-yaw') as HTMLInputElement).value) - v) < 0.6,
      yaw,
      { timeout: 15_000 },
    );
  } catch (error) {
    console.log('W16_DEPTH_TURN ' + JSON.stringify({ key, yaw, before, after: await state(page) }));
    const dir = process.env.KINETIC_SCREENSHOT_DIR;
    if (dir) await page.screenshot({ path: dir + '/w16-depth-turn.png' });
    throw error;
  }
}
