import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pixel } from './paint-browser-move.mjs';

export async function openStackFixture(browser, url, axe, size = { width: 256, height: 64 }) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    acceptDownloads: true,
    locale: 'en-US',
  });
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
  const project = await page.evaluate(({ width, height }) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    for (let x = 0; x < width; x++) {
      context.fillStyle = 'rgb(' + Math.round(35 + (150 * x) / (width - 1)) + ',65,85)';
      context.fillRect(x, 0, 1, height);
    }
    return {
      format: 'workbench-paint',
      version: 1,
      width,
      height,
      active: 0,
      layers: [
        {
          name: 'Color photograph',
          visible: true,
          locked: false,
          opacity: 1,
          blend: 'source-over',
          png: canvas.toDataURL('image/png'),
        },
      ],
    };
  }, size);
  async function load(value) {
    await page.locator('#projectFile').setInputFiles({
      name: 'correction-stack.paint.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(value)),
    });
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
  }
  await load(project);
  if (axe) await page.addScriptTag({ path: axe });
  const dialog = () => page.getByRole('dialog', { name: 'Color correction' });
  async function open() {
    await page.locator('#colorCorrection').click();
    await dialog().waitFor();
    return dialog();
  }
  async function editExposure(value) {
    const input = dialog().getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
    await input.fill(String(value));
    await input.blur();
    await dialog().getByRole('button', { name: 'Apply', exact: true }).click();
    await dialog().waitFor({ state: 'hidden' });
  }
  async function save() {
    const downloading = page.waitForEvent('download');
    await page.locator('#projectSave').click();
    return JSON.parse((await readFile(await (await downloading).path())).toString());
  }
  async function audit(label) {
    const violations = await page.evaluate(async () =>
      (
        await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })
      ).violations.map((entry) => entry.id),
    );
    assert.deepEqual(violations, [], label);
  }
  async function addTwo() {
    await open();
    await editExposure(0.4);
    await open();
    await dialog().getByRole('button', { name: 'Add adjustment' }).click();
    await page.locator('[role="dialog"][data-correction-mode="append"]').waitFor();
    await editExposure(0.9);
    return save();
  }
  return { page, project, load, dialog, open, editExposure, save, audit, addTwo, pixel: (x, y) => pixel(page, x, y) };
}
