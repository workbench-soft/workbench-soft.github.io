import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const engine = process.argv[2] ?? 'firefox';
assert.ok(['chromium', 'firefox', 'webkit'].includes(engine), 'Choose chromium, firefox or webkit.');
const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const browser = await require('playwright')[engine].launch();
try {
  const page = await browser.newPage();
  const result = await page.evaluate(async () => {
    const makeContext = () => {
      const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
      return canvas.getContext('2d');
    };
    const rgba = (context) => [...context.getImageData(0, 0, 1, 1).data];
    const original = makeContext();
    original.putImageData(new ImageData(Uint8ClampedArray.of(33, 35, 43, 128), 1, 1), 0, 0);
    const png = await new Promise((resolve) => original.canvas.toBlob(resolve, 'image/png'));
    const url = URL.createObjectURL(png);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const restored = makeContext();
      restored.drawImage(image, 0, 0);
      return { original: rgba(original), restored: rgba(restored) };
    } finally {
      URL.revokeObjectURL(url);
    }
  });
  console.log(JSON.stringify({ engine, version: browser.version(), ...result }));
  assert.deepEqual(result.restored, result.original, 'the native PNG round trip must preserve straight RGBA');
} finally {
  await browser.close();
}
