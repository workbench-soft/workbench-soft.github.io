import assert from 'node:assert/strict';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import {
  openAdmissionFile,
  prepareCancellationHistory,
  readAdmissionPixels,
  saveAdmissionProject,
} from './paint-browser-project-admission-state.mjs';

const status = (page, text) =>
  page.waitForFunction((text) => document.querySelector('#status').textContent === text, text);

// W04.1: a canvas whose pixels cannot be read must not become a project file.
export async function verifyProjectEncodeFailure(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const errors = [];
  let downloads = 0;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('download', () => downloads++);
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    await openAdmissionFile(page, await projectAdmissionFixture(page), 'encode-failure.paint.json');
    await status(page, 'Layered project opened.');
    const { before } = await prepareCancellationHistory(page);
    await page.evaluate(() => {
      const read = CanvasRenderingContext2D.prototype.getImageData;
      window.restoreCanvasEncoding = () => (CanvasRenderingContext2D.prototype.getImageData = read);
      CanvasRenderingContext2D.prototype.getImageData = () => {
        throw new RangeError('Out of memory');
      };
    });
    await page.locator('#projectSave').click();
    await status(page, 'Could not save the layered project.');
    assert.equal(downloads, 0, 'a failed encode downloads no file');
    assert.match(await page.title(), /^\* /, 'a failed encode leaves the project unsaved');
    await page.evaluate(() => window.restoreCanvasEncoding());
    assert.deepEqual(await readAdmissionPixels(page), before);
    const saved = await saveAdmissionProject(page);
    assert.ok(saved.layers.every((layer) => layer.png.startsWith('data:image/png;base64,')));
    assert.doesNotMatch(await page.title(), /^\* /);
    assert.deepEqual(errors, []);
    console.log('A project with an unencodable image stays unsaved and saves after the encoder recovers');
  } finally {
    await page.close();
  }
}
