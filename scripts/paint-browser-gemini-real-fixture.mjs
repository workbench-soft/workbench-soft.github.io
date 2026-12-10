import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';

export async function loadGeminiFixture(page) {
  const fixture = await page.evaluate(() => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 256, height: 192 });
    const context = canvas.getContext('2d');
    context.fillStyle = '#246090';
    context.fillRect(0, 0, canvas.width, canvas.height);
    const reference = Array.from(context.getImageData(0, 0, canvas.width, canvas.height).data);
    context.fillStyle = '#ff00ff';
    context.fillRect(112, 80, 32, 32);
    return {
      reference,
      project: {
        format: 'workbench-paint',
        version: 1,
        width: canvas.width,
        height: canvas.height,
        active: 0,
        layers: [
          {
            name: 'Synthetic Gemini repair',
            png: canvas.toDataURL(),
            visible: true,
            locked: false,
            opacity: 1,
            blend: 'source-over',
          },
        ],
      },
    };
  });
  await page.locator('#projectFile').setInputFiles({
    name: 'synthetic-gemini-repair.paint.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(fixture.project)),
  });
  await page.waitForFunction(() => document.getElementById('status').textContent === 'Layered project opened.');
  return fixture.reference;
}

export async function selectGeminiFixture(page) {
  await page.locator('[data-tool="rectSelect"]').click();
  await page.locator('#selectionMode').selectOption('replace');
  await page.locator('#selectionFeather').fill('0');
  await drag(page, { x: 96, y: 64 }, { x: 160, y: 128 });
  return page.locator('#overlay').evaluate((canvas) => {
    const rgba = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    return Array.from({ length: canvas.width * canvas.height }, (_, i) => rgba[i * 4 + 3]);
  });
}

export async function openGeminiFixture(page, prompt) {
  await page.locator('#aiFillSelection').click();
  await page.waitForFunction(() => !document.querySelector('#aiGeminiOption').disabled);
  const dialog = page.locator('#aiDialog');
  await dialog.locator('#aiMode').selectOption('gemini');
  await dialog.locator('#aiBlend').selectOption('off');
  await dialog.locator('#aiPrompt').fill(prompt);
  assert.equal(await dialog.locator('#aiGenerate').isEnabled(), true);
}

export function readGeminiPixels(page) {
  return page
    .locator('#image')
    .evaluate((canvas) => Array.from(canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data));
}
