import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';

const modal = '.liquify-dialog[data-state="open"]';

// U04: the Retouch group opens the same Liquify preview as the sidebar and gets the focus back.
export async function verifyLiquifyPalette(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  try {
    const entry = page.locator('.tools[data-paint-react] #liquifyTool');
    await entry.waitFor();
    await page.locator('#liquify:not(:disabled)').waitFor();
    // WebKit ends the text of the sidebar entry with a line break.
    const name = async (button) => (await button.innerText()).trim();
    assert.equal(await name(entry), await name(page.locator('#liquify')), 'Both entries share a name');
    const active = page.locator('.tools [aria-pressed="true"]');
    const tool = await active.getAttribute('data-tool');
    for (const open of [() => entry.click(), () => entry.press('Enter')]) {
      await open();
      await page.locator(modal).waitFor();
      await page.keyboard.press('Escape');
      await page.locator(modal).waitFor({ state: 'detached' });
      await page.waitForFunction(() => document.activeElement?.id === 'liquifyTool');
      assert.equal(await active.getAttribute('data-tool'), tool, 'Liquify keeps the current tool');
    }
    // On a phone the reason sits below the palette, so it has to come into view.
    await page
      .getByRole('button', { name: /^Lock / })
      .first()
      .click();
    await page.setViewportSize({ width: 390, height: 844 });
    await entry.click();
    const reason = page.locator('.liquify-entry [role="status"]');
    await reason.waitFor();
    await page.waitForFunction(() => {
      const box = document.querySelector('.liquify-entry [role="status"]').getBoundingClientRect();
      return box.top >= 0 && box.bottom <= innerHeight;
    });
    assert.equal(await page.locator(modal).count(), 0, 'A locked layer keeps Liquify closed');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
