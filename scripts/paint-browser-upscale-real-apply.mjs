import assert from 'node:assert/strict';
import { resourceArtwork } from './paint-browser-upscale-resources-support.mjs';

export async function verifyRealUpscaleApplication(page, before, exported, { width, height }) {
  assert.ok(await page.locator('#upscaleUse').isVisible(), 'Editable limit remains available for application');
  page.once('dialog', (dialog) => dialog.accept());
  const start = performance.now();
  await page.locator('#upscaleUse').click();
  await page.locator('#upscaleDialog').waitFor({ state: 'hidden' });
  const applyMs = performance.now() - start;
  const proof = await page.evaluate(
    async ({ exported, width, height }) => {
      const actual = document.getElementById('image');
      if (actual.width !== width || actual.height !== height) throw new Error('Unexpected applied dimensions');
      const image = new Image();
      image.src = exported;
      await image.decode();
      const stripe = Object.assign(document.createElement('canvas'), { width, height: 16 });
      const expected = stripe.getContext('2d', { willReadFrequently: true });
      const context = actual.getContext('2d');
      let different = 0;
      for (let y = 0; y < height; y += stripe.height) {
        const rows = Math.min(stripe.height, height - y);
        expected.clearRect(0, 0, width, stripe.height);
        expected.drawImage(image, 0, y, width, rows, 0, 0, width, rows);
        const a = context.getImageData(0, y, width, rows).data;
        const b = expected.getImageData(0, 0, width, rows).data;
        for (let i = 0; i < a.length; i += 4)
          if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) different++;
      }
      return { pixels: width * height, different };
    },
    { exported, width, height },
  );
  assert.equal(proof.different, 0, 'Every applied RGBA pixel matches the actual downloaded PNG');
  assert.match(await page.locator('#layerList').textContent(), /Upscaled image/);
  const undoStart = performance.now();
  await page.locator('#undo').click();
  const undoMs = performance.now() - undoStart;
  const restored = await resourceArtwork(page);
  assert.deepEqual(
    { width: restored.width, height: restored.height, png: restored.png, layers: restored.layers },
    { width: before.width, height: before.height, png: before.png, layers: before.layers },
    'Undo restores original source dimensions, pixels and layer name',
  );
  assert.equal(restored.undo, before.undo);
  assert.equal(restored.redo, false, 'The applied image remains redoable');
  return { applyMs, undoMs, ...proof };
}
