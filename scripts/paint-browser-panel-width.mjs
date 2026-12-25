import assert from 'node:assert/strict';

// Safari counted the full text of a select's option, so the panel scrolled sideways.
// Wide letters stand for the fonts of other systems.
export async function verifyPanelWidth(browser, url) {
  const page = await browser.newPage({ locale: 'ru-RU', viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    const panel = page.locator('aside[data-paint-react]');
    await panel.waitFor();
    await page.addStyleTag({ content: 'aside * { letter-spacing: 2px !important; }' });
    await page.locator('[data-tool="smart"]').click();
    await page.locator('#smartMethod').waitFor();
    const moved = await panel.evaluate((node) => {
      node.scrollLeft = 50;
      return node.scrollLeft;
    });
    assert.equal(moved, 0, 'The side panel does not scroll sideways');
    console.log('A long option keeps the side panel in place');
  } finally {
    await page.close();
  }
}
