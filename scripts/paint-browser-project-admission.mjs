import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';
import { verifyCorruptRecoveryHistory } from './paint-browser-corrupt-recovery-history.mjs';
import { verifyProjectAdmissionFeedback } from './paint-browser-project-admission-feedback.mjs';
import {
  invalidAdmissionProjects,
  projectAdmissionFixture,
  writeAdmissionDrafts,
} from './paint-browser-project-admission-fixture.mjs';
import {
  admissionSnapshot,
  assertAdmissionRejected,
  openAdmissionFile,
  readAdmissionPixels,
  saveAdmissionProject,
} from './paint-browser-project-admission-state.mjs';

export async function verifyProjectRasterAdmission(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('dialog', async (dialog) => {
    errors.push('Unexpected project replacement confirmation: ' + dialog.message());
    await dialog.dismiss();
  });
  await page.addInitScript(() => {
    const decode = HTMLImageElement.prototype.decode;
    window.paintAdmissionDecodeCalls = 0;
    HTMLImageElement.prototype.decode = function (...args) {
      window.paintAdmissionDecodeCalls++;
      return decode.apply(this, args);
    };
  });
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const fixture = await projectAdmissionFixture(page);
    await openAdmissionFile(page, fixture);
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
    const saved = await saveAdmissionProject(page);
    assert.deepEqual(saved, fixture, 'valid PNG layers and original rasters survive export unchanged');
    await openAdmissionFile(page, saved, 'roundtrip.paint.json');
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
    assert.deepEqual(await saveAdmissionProject(page), saved, 'retained original roundtrips through admission');
    const pixels = [await readAdmissionPixels(page)];
    await page.locator('[data-tool="brush"]').click();
    await page.locator('#size').fill('4');
    await page.locator('#brushFeather').fill('0');
    for (const [color, y] of [
      ['#ff0000', 16],
      ['#0000ff', 24],
    ]) {
      await page.locator('#color').fill(color);
      await drag(page, { x: 5, y }, { x: 32, y });
      pixels.push(await readAdmissionPixels(page));
    }
    assert.notDeepEqual(pixels[0], pixels[1], 'first stroke changes artwork');
    assert.notDeepEqual(pixels[1], pixels[2], 'second stroke has independent history');
    await page.locator('#undo').click();
    const before = await admissionSnapshot(page);
    assert.equal(before.undo && before.redo, true, 'both history directions exist before malformed opens');
    const invalid = invalidAdmissionProjects(fixture);
    for (const [index, project] of invalid.entries()) {
      await assertAdmissionRejected(page, before, () => openAdmissionFile(page, project, 'bad-' + index + '.json'));
    }
    await writeAdmissionDrafts(page, [invalid[0], invalid[3]]);
    for (let index = 0; index < 2; index++) {
      await page.locator('#recentFiles').click();
      await assertAdmissionRejected(
        page,
        before,
        () => page.getByRole('button', { name: 'Open Invalid PNG ' + index }).click(),
        true,
      );
    }
    await verifyCorruptRecoveryHistory(page, fixture, before);
    await page.locator('#undo').click();
    assert.deepEqual(await readAdmissionPixels(page), pixels[0], 'Undo retains the original checkpoint');
    for (const expected of pixels.slice(1)) {
      await page.locator('#redo').click();
      assert.deepEqual(await readAdmissionPixels(page), expected, 'Redo retains each exact pixel checkpoint');
    }
    assert.deepEqual(errors, []);
    await verifyProjectAdmissionFeedback(browser, url);
    console.log('PNG admission rejects corrupt portable/recovery layers before decode and preserves exact history');
  } finally {
    await page.close();
  }
}
