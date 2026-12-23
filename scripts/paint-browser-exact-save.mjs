import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertExactPixels, openExactProject, readArtwork } from './paint-browser-exact-fixture.mjs';
import { openCombinedProject, saveCombinedProject } from './paint-browser-combined-project.mjs';
import { drag } from './paint-browser-move.mjs';
import { smoothingKeepsValidPixels } from './paint-browser-exact-smoothing.mjs';

const undo = (page) => page.locator('#undo').click();

// Hold the first PNG so that an edit can land while the project is still being saved.
async function editDuringSave(page) {
  await page.evaluate(() => {
    const Native = window.FileReader;
    window.FileReader = class extends Native {
      readAsDataURL(blob) {
        window.FileReader = Native;
        window.releaseSave = () => super.readAsDataURL(blob);
      }
    };
  });
  const downloading = page.waitForEvent('download');
  await page.locator('#projectSave').click();
  await page.waitForFunction(() => window.releaseSave);
  assert.equal(await page.locator('#status').textContent(), 'Saving project\u2026');
  await drag(page, { x: 20, y: 20 }, { x: 100, y: 80 });
  await page.evaluate(() => window.releaseSave());
  return readFile(await (await downloading).path());
}

export async function verifyExactSave(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await openExactProject(page);
    // A move and a rotation keep the original raster, which is saved beside the layer.
    await page.locator('[data-tool="transform"]').click();
    await page.locator('#stage').focus();
    await page.keyboard.press('Shift+ArrowRight');
    const rotates = await smoothingKeepsValidPixels(page);
    if (!rotates) console.log('Engine limit: smoothing stores color above alpha, so only moves are compared');
    if (rotates) await page.keyboard.press(']');
    const edited = await readArtwork(page);
    const first = await saveCombinedProject(page);
    assert.doesNotMatch(await page.title(), /^\* /, 'a finished save marks the project saved');
    assert.ok(
      JSON.parse(first).layers.some((layer) => layer.originalRaster),
      'the original raster is saved',
    );
    await openCombinedProject(page, first);
    assertExactPixels(await readArtwork(page), edited, 'Reopened project');
    const again = await saveCombinedProject(page);
    assert.deepEqual(JSON.parse(again), JSON.parse(first), 'Saving a reopened project writes the same file');
    await page.locator('#stage').focus();
    await page.keyboard.press(rotates ? '[' : 'Shift+ArrowDown');
    const last = await readArtwork(page);
    await openCombinedProject(page, await saveCombinedProject(page));
    assertExactPixels(await readArtwork(page), last, 'Project reopened after another transform');
    await page.locator('[data-tool="brush"]').click();
    const during = await editDuringSave(page);
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project saved.');
    assert.match(await page.title(), /^\* /, 'an edit made during the save stays unsaved');
    await undo(page);
    assert.doesNotMatch(await page.title(), /^\* /, 'Undo returns to the saved state');
    await openCombinedProject(page, during);
    assertExactPixels(await readArtwork(page), last, 'The file holds the state from the click');
    assert.deepEqual(errors, []);
    console.log('Exact pixels: saved projects reopen unchanged, and edits during a save stay unsaved');
  } finally {
    await page.close();
  }
}
