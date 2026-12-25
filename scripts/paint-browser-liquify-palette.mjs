import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';

const modal = '.liquify-dialog[data-state="open"]';

/**
 * A push aimed at a photo that still moves would miss it, so each painted frame has it in one place.
 * A new resize observer reports after the layout of the editor and right before the paint. A timer can
 * also fire between an update of the page and its layout, and see a place that no one gets to see.
 */
async function verifyStillPhoto(page, entry) {
  await page.evaluate(() => {
    window.paintLiquifyPlaces = [];
    const read = () => {
      const photo = document.querySelector('.liquify-viewport canvas');
      if (photo)
        new ResizeObserver((_, observer) => {
          observer.disconnect();
          window.paintLiquifyPlaces.push(Math.round(photo.getBoundingClientRect().x));
        }).observe(photo);
      if (window.paintLiquifyPlaces.length < 30) requestAnimationFrame(read);
    };
    requestAnimationFrame(read);
  });
  await entry.click();
  await page.waitForFunction(() => window.paintLiquifyPlaces.length >= 30);
  const places = await page.evaluate(() => [...new Set(window.paintLiquifyPlaces)]);
  assert.equal(places.length, 1, 'The Liquify photo stays in one place: ' + places);
  await page.keyboard.press('Escape');
  await page.locator(modal).waitFor({ state: 'detached' });
}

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
    await verifyStillPhoto(page, entry);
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
