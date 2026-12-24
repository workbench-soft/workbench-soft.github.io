import assert from 'node:assert/strict';

const look = (locator) =>
  locator.evaluate((element) => {
    const { color, outlineStyle } = getComputedStyle(element);
    return { color, outlineStyle };
  });

// Forced colors drop the theme, so the active tool and layer need system colors of their own.
export async function verifyForcedColors(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, forcedColors: 'active' });
  try {
    await page.goto(url);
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
  } finally {
    await page.close();
  }
}
