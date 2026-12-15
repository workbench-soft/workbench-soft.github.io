import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { installMountedFixture } from './paint-browser-liquify-mount-fixture.mjs';

export async function verifyLiquifyMountedPreview(browser) {
  const bundle = await build({
    stdin: {
      contents: `export { mountLiquifyPreview } from './src/paint/ui/liquify-preview-mount.ts';
export { createLiquifyRasterSession } from './src/paint/engine/liquify-raster-session.ts';`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    format: 'iife',
    globalName: 'liquifyMount',
    platform: 'browser',
    target: 'es2022',
  });
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 640, height: 480 } });
  try {
    await page.setContent(
      '<main style="position:absolute;left:20px;top:20px;width:424px;height:224px;overflow:hidden;touch-action:none"></main>',
    );
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    await page.evaluate(installMountedFixture);
    await page.waitForFunction(() => mountedFixture.binding.view.zoom === 0.5);
    assert.equal(await page.evaluate(() => mountedFixture.matchesOriginal()), true);
    await page.mouse.move(100, 120);
    await page.mouse.down();
    await page.mouse.move(160, 120, { steps: 4 });
    await page.mouse.up();
    assert.equal(await page.evaluate(() => mountedFixture.matchesOriginal()), false);
    await page.evaluate(() => {
      mountedFixture.remember();
    });
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const first = { x: 200, y: 120, id: 1 };
    const moved = { ...first, x: 240 };
    const second = { x: 24, y: 120, id: 2 }; // inside viewport, outside the painted image
    await touch('touchStart', [first]);
    await touch('touchMove', [moved]);
    await page.waitForFunction(() => !mountedFixture.matchesFinished());
    await touch('touchStart', [moved, second]);
    await touch('touchMove', [{ ...moved, x: 330 }, second]);
    await touch('touchEnd', []);
    const result = await page.evaluate(() => ({
      pixels: mountedFixture.matchesFinished(),
      zoom: mountedFixture.binding.view.zoom,
      size: [mountedFixture.canvas.width, mountedFixture.canvas.height],
      errors: mountedFixture.errors,
    }));
    assert.equal(result.pixels, true);
    assert.ok(result.zoom > 0.5);
    assert.deepEqual(result.size, [800, 400]);
    assert.deepEqual(result.errors, []);
    await page.evaluate(() => {
      mountedFixture.binding.fit();
      mountedFixture.host.style.width = '224px';
      mountedFixture.host.style.height = '424px';
    });
    await page.waitForFunction(() => mountedFixture.binding.view.zoom === 0.25);
    assert.equal(await page.evaluate(() => mountedFixture.matchesFinished()), true);
    await page.evaluate(() => mountedFixture.binding.dispose());
    assert.deepEqual(
      await page.evaluate(() => ({
        detached: mountedFixture.canvas.parentNode === null,
        style: mountedFixture.canvas.getAttribute('style'),
        pixels: mountedFixture.matchesFinished(),
      })),
      { detached: true, style: null, pixels: true },
    );
  } finally {
    await page.close();
  }
}
