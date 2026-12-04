import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';

export async function verifyProjectSession(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const snapshot = () => page.locator('#image').evaluate((canvas) => canvas.toDataURL());
  const identity = () => page.evaluate(() => sessionStorage.getItem('paint-recent-project'));
  const upload = (project) =>
    page.locator('#projectFile').setInputFiles({
      name: 'replacement.paint.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(project)),
    });
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await page.locator('[data-tool="brush"]').click();
    await drag(page, { x: 440, y: 280 }, { x: 500, y: 280 });
    await page.waitForFunction(() =>
      document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'),
    );
    const checkpoint = await identity();
    assert.ok(checkpoint, 'the existing project has a durable recovery identity');
    const earlier = await snapshot();
    await page.locator('#recentFiles').click();
    await page.locator('#recoveryEnabled').uncheck();
    await page.keyboard.press('Escape');
    await drag(page, { x: 440, y: 320 }, { x: 500, y: 320 });
    const edited = await snapshot();
    assert.notEqual(edited, earlier, 'the second stroke is an unsaved change');
    const project = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 24;
      const context = canvas.getContext('2d');
      context.fillStyle = '#123456';
      context.fillRect(0, 0, 32, 24);
      return {
        format: 'workbench-paint',
        version: 1,
        width: 32,
        height: 24,
        active: 0,
        layers: [
          {
            name: 'Replacement',
            visible: true,
            locked: false,
            opacity: 1,
            blend: 'source-over',
            png: canvas.toDataURL(),
          },
        ],
      };
    });
    await upload({ ...project, layers: [] });
    await page.waitForFunction(
      () => document.querySelector('#status').textContent === 'Invalid project dimensions or layer count.',
    );
    assert.equal(await snapshot(), edited, 'a corrupt upload preserves every existing pixel');
    assert.equal(await identity(), checkpoint, 'a corrupt upload preserves recovery identity');
    const rejected = page.waitForEvent('dialog');
    const opening = upload(project);
    const prompt = await rejected;
    assert.equal(prompt.type(), 'confirm');
    assert.match(prompt.message(), /Open project/);
    await prompt.dismiss();
    await opening;
    assert.equal(await snapshot(), edited, 'refusing replacement preserves every existing pixel');
    assert.equal(await identity(), checkpoint, 'refusing replacement preserves recovery identity');
    await page.locator('#undo').click();
    assert.equal(await snapshot(), earlier, 'Undo still reaches the prior stroke after failed opens');
    await page.locator('#redo').click();
    assert.equal(await snapshot(), edited, 'Redo still restores the unsaved stroke after failed opens');
    page.once('dialog', (dialog) => dialog.accept());
    await upload(project);
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
    assert.deepEqual(await page.locator('#image').evaluate((canvas) => [canvas.width, canvas.height]), [32, 24]);
    assert.equal(await page.locator('#undo').isDisabled(), true, 'accepted replacement starts its own history');
    assert.equal(await page.locator('#redo').isDisabled(), true);
    assert.deepEqual(errors, []);
    console.log(
      'Corrupt and cancelled project opens preserve pixels, identity and undo/redo; later replacement succeeds',
    );
  } finally {
    await page.close();
  }
}
