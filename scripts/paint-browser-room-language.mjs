import assert from 'node:assert/strict';
import { assertTranslated, scripts } from './paint-browser-dialog-language.mjs';
import { openRoomControls } from './paint-browser-room-controls.mjs';

const open = '.paint-modal-content[data-state="open"]';

async function checkDialog(page, index, script, name, prepare) {
  await page.locator('.shared-room-controls .commands button').nth(index).click();
  const dialog = page.locator(open);
  await dialog.locator('section, form').first().waitFor();
  await prepare?.(dialog);
  await assertTranslated(page, open, script, name);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
}

// Each button with a warning opens it in place, so the check reads the warning too.
async function openWarnings(dialog) {
  await dialog.locator('li').first().waitFor();
  const last = dialog.locator('li').last().locator('.shared-project-actions > button').last();
  await last.click();
  await dialog.locator('.shared-revoke-confirm').first().waitFor();
}

async function checkStatus(page, script, name) {
  await page.evaluate(() => window.paintRoomControls.status());
  await page.locator('.shared-project > summary').click();
  await page.locator('.shared-project-panel').waitFor();
  await page.locator('.shared-project-panel > .shared-project-actions button').last().click();
  await page.locator('#shared-leave-warning').waitFor();
  await assertTranslated(page, '.shared-project', script, `${name}, status`);
}

// U03: the shared rooms follow the browser, from the first button to the last warning.
export async function verifyRoomLanguage(browser) {
  for (const [locale, script] of Object.entries(scripts))
    for (const width of [1280, 390]) {
      const { page, errors } = await openRoomControls(browser, { locale, viewport: { width, height: 900 } });
      const name = `${locale}, ${width}`;
      try {
        await page.evaluate(() => window.paintRoomControls.attach());
        await page.locator('.shared-room-controls button').first().waitFor();
        await assertTranslated(page, '.shared-room-controls', script, `${name}, buttons`);
        await checkDialog(page, 0, script, `${name}, share`, (dialog) => dialog.locator('dl').waitFor());
        await checkDialog(page, 1, script, `${name}, join`, async (dialog) => {
          await dialog.locator('textarea').fill('invalid');
          await dialog.locator('input[type="text"]').fill('artwork');
          await dialog.locator('button[type="submit"]').click();
          await dialog.locator('[role="alert"]').waitFor();
        });
        await checkDialog(page, 2, script, `${name}, saved`, openWarnings);
        await page.evaluate(() => window.paintRoomControls.versions());
        await checkDialog(page, 0, script, `${name}, manage`, async (dialog) => {
          await dialog.locator('.shared-project-actions button').nth(1).click();
          await dialog.locator('.shared-invite-link').waitFor();
          await openWarnings(dialog);
        });
        await checkDialog(page, 1, script, `${name}, versions`, openWarnings);
        await checkStatus(page, script, name);
        assert.deepEqual(errors, [], `${name}: no uncaught errors`);
      } finally {
        await page.close();
      }
    }
}
