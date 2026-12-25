import assert from 'node:assert/strict';

async function pasteImage(page) {
  return page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 3;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f00';
    ctx.fillRect(0, 0, 3, 3);
    const png = await new Promise((resolve) => canvas.toBlob(resolve));
    const clipboardData = new DataTransfer();
    clipboardData.items.add(new File([png], 'Pasted image.png', { type: 'image/png' }));
    const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData });
    // Firefox leaves the files out of an event made by a script. A real paste has them.
    if (!event.clipboardData.files.length) Object.defineProperty(event, 'clipboardData', { value: clipboardData });
    document.activeElement.dispatchEvent(event);
    return event.defaultPrevented;
  });
}

export async function verifyRecentClipboard(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    const layers = page.locator('#layerList .layer-row');
    await layers.first().waitFor();
    await page.locator('#recentFiles').click();
    await page.locator('#recoveryPanel').waitFor();
    assert.equal(await pasteImage(page), false, 'Recent keeps ownership of input');
    await page.keyboard.press('Escape');
    await page.locator('#recoveryPanel').waitFor({ state: 'hidden' });
    assert.equal(await layers.count(), 1);
    await page.locator('#stage').focus();
    assert.equal(await pasteImage(page), true, 'the editor accepts images after Recent closes');
    await layers.nth(1).waitFor();
    assert.equal(await layers.count(), 2);
  } finally {
    await page.close();
  }
}
