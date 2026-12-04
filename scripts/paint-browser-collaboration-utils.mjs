import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { drag } from './paint-browser-move.mjs';

export async function collaborationBundle() {
  const require = createRequire(import.meta.url);
  const astro = createRequire(require.resolve('astro/package.json'));
  const vite = createRequire(astro.resolve('vite/package.json'));
  const { build } = vite('esbuild');
  const result = await build({
    entryPoints: ['scripts/paint-browser-collaboration-fixture.mjs'],
    bundle: true,
    platform: 'browser',
    format: 'iife',
    write: false,
  });
  return result.outputFiles[0].text;
}

export async function collaborationPage(context, url, content, errors) {
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url);
  await page
    .waitForFunction(() => document.querySelector('#layerList .layer-row'))
    .catch((error) => {
      throw new Error('Paint collaboration bootstrap failed: ' + errors.join('; '), { cause: error });
    });
  await page.addScriptTag({ content });
  return page;
}

export async function digest(page) {
  return page.locator('#image').evaluate(async (canvas) => {
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', pixels));
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  });
}

// Explicit test relay: each independent context owns its Y.Doc and browser storage.
// No WebSocket, production service or server durability is simulated as real evidence.
export async function exchange(first, second) {
  const [a, b] = await Promise.all([exportEncoded(first), exportEncoded(second)]);
  await Promise.all([applyEncoded(first, b), applyEncoded(second, a)]);
  assert.equal(await digest(first), await digest(second), 'Independent Canvas engines converge exactly');
}

export const exportEncoded = (page) => page.evaluate(() => window.paintCollaboration.exportEncoded());
export const applyEncoded = (page, bytes) =>
  page.evaluate((value) => window.paintCollaboration.applyEncoded(value), bytes);

export async function draw(page, color, from, to, tool = 'brush') {
  await page.locator(`[data-tool="${tool}"]`).click();
  if (tool !== 'eraser') await page.locator('#color').fill(color);
  await page.locator('#size').fill('20');
  await page.locator('#opacity').fill('100');
  await drag(page, from, to);
}

export async function startStroke(page, from, to) {
  const box = await page.locator('#stage').boundingBox();
  const point = (p) => ({ x: box.x + (p.x * box.width) / 960, y: box.y + (p.y * box.height) / 600 });
  const a = point(from);
  const b = point(to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 8 });
}
