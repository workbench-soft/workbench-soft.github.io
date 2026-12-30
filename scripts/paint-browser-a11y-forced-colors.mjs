import assert from 'node:assert/strict';
import { contrast } from './paint-browser-a11y-contrast.mjs';

const look = (locator) =>
  locator.evaluate((element) => {
    const { color, outlineStyle } = getComputedStyle(element);
    return { color, outlineStyle };
  });

async function checkBoundary(locator, pseudo, minimum) {
  const { edge, background, width, style } = await locator.evaluate((element, pseudo) => {
    let panel = element.parentElement;
    while (panel && getComputedStyle(panel).backgroundColor === 'rgba(0, 0, 0, 0)') panel = panel.parentElement;
    const border = getComputedStyle(element, pseudo);
    const background = panel && getComputedStyle(panel).backgroundColor;
    return { edge: border.borderTopColor, background, width: border.borderTopWidth, style: border.borderTopStyle };
  }, pseudo);
  assert.equal(style, 'solid');
  assert.ok(parseFloat(width) >= minimum, `Boundary width is ${width}`);
  assert.ok(background && contrast(edge, background) >= 3, `Boundary ${edge} contrasts with ${background}`);
}

// Playwright defaults to forced-colors: none. Remove that override for the native check.
export async function verifyForcedColors(browser, url, { native = false, screenshot } = {}) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    ...(native ? {} : { forcedColors: 'active' }),
  });
  try {
    if (native) await page.emulateMedia({ forcedColors: null, colorScheme: null, contrast: null });
    await page.goto(url);
    assert.equal(
      await page.evaluate(() => matchMedia('(forced-colors: active)').matches),
      true,
      native ? 'Edge must report the Windows contrast setting' : 'Browser contrast emulation must be active',
    );
    await page.locator('#layerList .layer-row').first().waitFor();
    const tool = (id) => page.locator(`[data-tool="${id}"]`);
    await tool('pencil').click();
    const pressed = await look(tool('pencil'));
    assert.notEqual(pressed.color, (await look(tool('brush'))).color, 'The active tool stands out');
    await page.locator('#layerAdd').click();
    const row = (active) => page.locator(`.layer-row[data-active="${active}"]`);
    await row(false).waitFor();
    assert.equal((await look(row(true))).outlineStyle, 'solid', 'The active layer has an outline');
    assert.equal((await look(row(false))).outlineStyle, 'none', 'The other layer has none');
    if (native) {
      await page.locator('#stage').focus();
      await page.keyboard.press('Shift');
      assert.equal(await page.locator('#stage:focus-visible').count(), 1);
      await checkBoundary(page.locator('#viewport'), '::after', 2);
      if (screenshot) await page.screenshot({ path: screenshot });
      await page.locator('#save').press('Enter');
      const field = page.locator('#exportDialog #exportName');
      await field.waitFor();
      await checkBoundary(field, null, 1);
    }
  } catch (error) {
    if (screenshot) await page.screenshot({ path: screenshot }).catch(() => {});
    throw error;
  } finally {
    await page.close();
  }
}
