import assert from 'node:assert/strict';

const pickers = [
  ['#open', 'file'],
  ['#layerImport', 'layerFile'],
  ['#projectOpen', 'projectFile'],
];

// Each button opens one native picker for its own input, by mouse and by keyboard.
export async function verifyFilePickers(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  const opened = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('filechooser', (chooser) => opened.push(chooser));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    if (process.env.PAINT_BROWSER_DIST === '1') await page.locator('#projectOpen[data-paint-react]').waitFor();
    for (const [button, input] of pickers) {
      for (const open of [() => page.locator(button).click(), () => page.locator(button).press('Enter')]) {
        opened.length = 0;
        const choosing = page.waitForEvent('filechooser');
        await open();
        const chooser = await choosing;
        assert.equal(await chooser.element().getAttribute('id'), input);
        await page.evaluate(() => new Promise(requestAnimationFrame));
        assert.equal(opened.length, 1, button + ' opens one picker');
      }
    }
    // The input is cleared after each choice, so the same project can be chosen again.
    await page.evaluate(() => {
      window.projectChoices = 0;
      document.getElementById('projectFile').addEventListener('change', () => window.projectChoices++);
    });
    const same = { name: 'same.paint.json', mimeType: 'application/json', buffer: Buffer.from('{}') };
    for (let choice = 1; choice <= 2; choice++) {
      const choosing = page.waitForEvent('filechooser');
      await page.locator('#projectOpen').click();
      await (await choosing).setFiles(same);
      await page.waitForFunction((count) => window.projectChoices === count, choice);
      assert.equal(await page.locator('#projectFile').inputValue(), '');
    }
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
