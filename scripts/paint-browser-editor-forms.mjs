import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { engine } from './paint-browser-engine-steps.mjs';
import { drag } from './paint-browser-move.mjs';
import { verifyPanelWidth } from './paint-browser-panel-width.mjs';
import { createPaintAudit } from './paint-browser-quality-audit.mjs';
import { assertSamePng } from './paint-browser-png-pixels.mjs';

export async function verifyEditorForms(browser, url, axe) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  try {
    await page.goto(url);
    await page.locator('#new[data-paint-react]').click();
    const dialog = page.getByRole('dialog', { name: 'New image' });
    await dialog.getByRole('spinbutton', { name: 'Canvas width (px)' }).fill('8192');
    await dialog.getByRole('spinbutton', { name: 'Canvas height (px)' }).fill('8192');
    assert.equal(await dialog.getByRole('button', { name: 'Create image' }).isDisabled(), true);
    await dialog.getByRole('spinbutton', { name: 'Canvas width (px)' }).fill('320');
    await dialog.getByRole('spinbutton', { name: 'Canvas height (px)' }).fill('240');
    const audit = await createPaintAudit(page, axe);
    await audit('New image dialog');
    await dialog.getByRole('button', { name: 'Create image' }).click();
    await page.waitForFunction(() => document.getElementById('image').width === 320);
    await page.locator('[data-tool="text"]').click();
    await page.locator('#textContent').fill('First');
    await page.locator('#textFont').fill('monospace');
    await page.locator('#textBold').check();
    await page.locator('#textItalic').check();
    await page.locator('#color').fill('#123456');
    await page.locator('#size').fill('32');
    await page.locator('#opacity').fill('65');
    await drag(page, { x: 30, y: 30 }, { x: 30, y: 30 });
    await page.locator('#editText').click();
    const text = page.getByRole('dialog', { name: 'Edit text layer' });
    await text.getByRole('textbox', { name: 'Text', exact: true }).fill('Second');
    await text.getByRole('button', { name: 'Apply text' }).click();
    await text.waitFor({ state: 'hidden' });
    await page.locator('#editText').click();
    assert.equal(await text.getByRole('textbox', { name: 'Text', exact: true }).inputValue(), 'Second');
    await page.keyboard.press('Escape');
    await text.waitFor({ state: 'hidden' });
    await page.locator('#undo').click();
    await page.locator('#editText').click();
    assert.equal(await text.getByRole('textbox', { name: 'Text', exact: true }).inputValue(), 'First');
    await page.keyboard.press('Escape');
    await text.waitFor({ state: 'hidden' });
    const save = async () => {
      const pending = page.waitForEvent('download');
      await page.locator('#projectSave').click();
      return readFile(await (await pending).path());
    };
    const initial = JSON.parse((await save()).toString()).layers.at(-1);
    assert.equal(initial.text.value, 'First');
    assert.equal(initial.text.font, 'monospace');
    assert.equal(initial.text.bold, true);
    assert.equal(initial.text.italic, true);
    assert.equal(initial.text.color, '#123456');
    assert.equal(initial.text.size, 32);
    assert.equal(initial.opacity, 0.65);
    await page.locator('[data-tool="transform"]').click();
    await page.locator('#stage').focus();
    await page.keyboard.press('Shift+ArrowRight');
    await page.keyboard.press(']');
    const saved = await save();
    const transformed = JSON.parse(saved.toString()).layers.at(-1);
    assert.notDeepEqual(transformed.text, initial.text);
    assert.equal(transformed.text.value, 'First');
    assert.equal(transformed.originalRaster, undefined);
    await page.locator('#projectFile').setInputFiles({
      name: 'editable-text.paint.json',
      mimeType: 'application/json',
      buffer: saved,
    });
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
    const reopened = JSON.parse((await save()).toString()).layers.at(-1);
    assert.deepEqual(reopened.text, transformed.text);
    // WebKit stores color above alpha in a smoothed layer, see specs/paint-exact-raster.md.
    if (engine === 'webkit') console.log('webkit skips the pixels of a transformed text layer after reopening');
    else await assertSamePng(page, reopened.png, transformed.png);
    await page.locator('#editText').click();
    await text.getByRole('textbox', { name: 'Text', exact: true }).fill('Third');
    await text.getByRole('button', { name: 'Apply text' }).click();
    await text.waitFor({ state: 'hidden' });
    const edited = JSON.parse((await save()).toString()).layers.at(-1);
    assert.deepEqual(edited.text, { ...transformed.text, value: 'Third' });
    assert.notEqual(edited.png, reopened.png);
    await page.locator('#undo').click();
    const undone = JSON.parse((await save()).toString()).layers.at(-1);
    assert.deepEqual(undone.text, reopened.text);
    await assertSamePng(page, undone.png, reopened.png);
    console.log('Editable text preserves styling and transform across project reload, editing and undo');
  } finally {
    await page.close();
  }
  await verifyPanelWidth(browser, url);
}
