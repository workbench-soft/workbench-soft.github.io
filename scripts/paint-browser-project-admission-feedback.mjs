import assert from 'node:assert/strict';
import { projectAdmissionFixture, invalidAdmissionProjects } from './paint-browser-project-admission-fixture.mjs';
import {
  openAdmissionFile,
  readAdmissionPixels,
  prepareCancellationHistory,
} from './paint-browser-project-admission-state.mjs';

export async function verifyProjectAdmissionFeedback(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.addInitScript(() => {
      const read = File.prototype.text;
      File.prototype.text = async function (...args) {
        const contents = await read.apply(this, args);
        if (this.name === 'delayed.paint.json')
          await new Promise((resolve) => {
            window.releaseAdmissionRead = resolve;
          });
        return contents;
      };
    });
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    if (process.env.PAINT_BROWSER_DIST === '1') await page.locator('#projectOpen[data-paint-react]').waitFor();
    const fixture = await projectAdmissionFixture(page);
    const invalid = invalidAdmissionProjects(fixture)[0];
    await page.evaluate(() => {
      const status = document.querySelector('#status');
      window.admissionMessages = [];
      new MutationObserver(() => window.admissionMessages.push(status.textContent)).observe(status, {
        subtree: true,
        childList: true,
        characterData: true,
      });
    });
    for (let attempt = 0; attempt < 2; attempt++) {
      await page.evaluate(() => {
        delete window.releaseAdmissionRead;
      });
      const choosing = page.waitForEvent('filechooser');
      await page.bringToFront();
      await page.locator('#projectOpen').focus();
      await page.keyboard.press('Enter');
      await (
        await choosing
      ).setFiles({
        name: 'delayed.paint.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(invalid)),
      });
      await page.waitForFunction(() => typeof window.releaseAdmissionRead === 'function');
      assert.equal(await page.locator('#status').getAttribute('role'), 'status');
      assert.equal(await page.locator('#status').textContent(), 'Opening project…');
      await page.evaluate(() => window.releaseAdmissionRead());
      await page.waitForFunction(() => /PNG/.test(document.querySelector('#status').textContent));
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'projectOpen');
      assert.equal(await page.locator('#projectOpen').evaluate((node) => getComputedStyle(node).outlineStyle), 'solid');
    }
    const messages = await page.evaluate(() => window.admissionMessages);
    assert.equal(messages.filter((text) => text === 'Opening project…').length, 2);
    assert.equal(messages.filter((text) => /PNG/.test(text)).length, 2, 'same error is announced after each retry');
    await page.setViewportSize({ width: 375, height: 667 });
    assert.equal(await page.locator('#status').evaluate((node) => node.scrollWidth <= node.clientWidth), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.setViewportSize({ width: 1280, height: 900 });
    await openAdmissionFile(page, fixture);
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
    await page.locator('#recentFiles').click();
    await page.locator('#recoveryEnabled').uncheck();
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.activeElement?.id === 'recentFiles');
    const { before, later } = await prepareCancellationHistory(page);
    const confirming = page.waitForEvent('dialog');
    await openAdmissionFile(page, fixture, 'cancel.paint.json');
    const confirmation = await confirming;
    assert.match(confirmation.message(), /Open project/);
    await confirmation.dismiss();
    await page.waitForFunction(
      () => document.querySelector('#status').textContent === 'Project opening cancelled. Your artwork is unchanged.',
    );
    assert.deepEqual(await readAdmissionPixels(page), before);
    assert.equal(await page.locator('#undo').isEnabled(), true);
    assert.equal(await page.locator('#redo').isEnabled(), true);
    await page.locator('#redo').click();
    assert.deepEqual(await readAdmissionPixels(page), later);
    await page.locator('#undo').click();
    assert.deepEqual(await readAdmissionPixels(page), before);
    assert.deepEqual(errors, []);
    console.log('Project opening announces loading, repeated errors and cancellation with keyboard focus retained');
  } finally {
    await page.close();
  }
}
