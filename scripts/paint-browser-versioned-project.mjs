import { drag } from './paint-browser-move.mjs';

// Small deterministic local artwork keeps service tests about editor behavior.
// The imported source extends beyond its display size and the text uses real UI.
export async function prepareVersionedProject(page) {
  const values = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 80;
    canvas.height = 60;
    const context = canvas.getContext('2d');
    context.fillStyle = '#194ec8';
    context.fillRect(0, 0, 80, 60);
    context.fillStyle = '#27ae60';
    context.fillRect(50, 0, 30, 60);
    context.fillStyle = '#ed3224';
    context.fillRect(10, 20, 16, 16);
    const project = {
      format: 'workbench-paint',
      version: 1,
      width: 80,
      height: 60,
      active: 0,
      layers: [
        { name: 'Pattern', png: canvas.toDataURL(), visible: true, locked: false, opacity: 1, blend: 'source-over' },
      ],
    };
    canvas.width = 160;
    canvas.height = 80;
    context.fillStyle = '#a531bb';
    context.fillRect(70, 20, 40, 40);
    context.fillStyle = '#fee44e';
    context.fillRect(90, 20, 20, 40);
    return { project, original: canvas.toDataURL() };
  });
  await page.locator('#projectFile').setInputFiles({
    name: 'versioned.paint.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(values.project)),
  });
  await page.waitForFunction(
    () =>
      document.querySelector('#image').width === 80 &&
      document.querySelector('#status').textContent === 'Layered project opened.',
  );
  await page.locator('#layerFile').setInputFiles({
    name: 'Retained-original.png',
    mimeType: 'image/png',
    buffer: Buffer.from(values.original.split(',')[1], 'base64'),
  });
  await page.waitForFunction(() => document.querySelectorAll('#layerList .layer-row').length === 2);
  await page.locator('[data-tool="text"]').click();
  await page.locator('#textContent').fill('Shared');
  await page.locator('#textFont').fill('monospace');
  await page.locator('#textBold').check();
  await page.locator('#textItalic').check();
  await page.locator('#size').fill('12');
  await page.locator('#color').fill('#112233');
  await page.locator('#opacity').fill('100');
  await drag(page, { x: 4, y: 4 }, { x: 4, y: 4 });
  await page.waitForFunction(() => document.querySelectorAll('#layerList .layer-row').length === 3);
}
