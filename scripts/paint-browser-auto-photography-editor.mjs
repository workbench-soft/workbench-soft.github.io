import { readFile } from 'node:fs/promises';

const preview = 'canvas[aria-label="Layer preview: Before / After"]';

export function autoPhotographyEditor(page, sharp, { name, width, height, input }) {
  const project = {
    format: 'workbench-paint',
    version: 1,
    width,
    height,
    active: 0,
    layers: [
      {
        name,
        visible: true,
        locked: false,
        opacity: 1,
        blend: 'source-over',
        png: 'data:image/png;base64,' + input.toString('base64'),
      },
    ],
  };
  const dialog = page.getByRole('dialog', { name: 'Color correction' });
  const action = (label) => dialog.getByRole('button', { name: label, exact: true });
  const control = (label) => dialog.getByRole('spinbutton', { name: label, exact: true });
  const fields = () =>
    dialog
      .getByRole('spinbutton')
      .evaluateAll((inputs) =>
        Object.fromEntries(
          inputs
            .map((field) => [field.getAttribute('aria-label'), field.value])
            .filter(([label]) => label?.endsWith(' — Value')),
        ),
      );
  const canvas = async (selector = '#image') =>
    Buffer.from((await page.locator(selector).evaluate((element) => element.toDataURL())).split(',')[1], 'base64');
  const rgba = (data) => sharp(data).ensureAlpha().raw().toBuffer();
  const open = async (saved) => {
    await page.locator('#projectFile').setInputFiles({
      name: name + '.paint.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(saved)),
    });
    await page.waitForFunction(() => document.querySelector('#status')?.textContent === 'Layered project opened.');
  };
  const download = async (selector) => {
    const pending = page.waitForEvent('download');
    await page.locator(selector).click();
    return readFile(await (await pending).path());
  };
  const waitPreview = () =>
    page.waitForFunction((s) => document.querySelector(s)?.getAttribute('aria-busy') === 'false', preview);
  const close = () => dialog.waitFor({ state: 'hidden' });
  return { project, dialog, action, control, fields, canvas, rgba, open, download, waitPreview, close };
}
