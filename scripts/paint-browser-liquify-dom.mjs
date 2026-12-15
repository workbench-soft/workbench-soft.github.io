import assert from 'node:assert/strict';
import { build } from 'esbuild';

import { installFixture } from './paint-browser-liquify-dom-fixture.mjs';

export async function verifyLiquifyPreviewDom(browser) {
  const bundle = await build({
    entryPoints: ['src/paint/ui/liquify-preview-dom.ts'],
    bundle: true,
    write: false,
    format: 'iife',
    globalName: 'liquifyDom',
    platform: 'browser',
    target: 'es2022',
  });
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 400, height: 300 } });
  try {
    await page.setContent(
      '<canvas width="192" height="96" style="position:absolute;left:20px;top:20px;width:96px;height:48px;touch-action:none"></canvas>',
    );
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    await page.evaluate(installFixture);
    await page.mouse.move(40, 40);
    await page.mouse.down();
    await page.mouse.move(300, 200);
    await page.mouse.up();
    const mouse = await page.evaluate(() => ({
      calls: fixture.calls,
      leaked: fixture.leaked,
      captured: fixture.canvas.hasPointerCapture(fixture.pointerId),
    }));
    assert.deepEqual(mouse.calls[0], ['begin', { x: 40, y: 40 }, true]);
    assert.deepEqual(mouse.calls.slice(-2), [['move', { x: 192, y: 96 }], ['finish']]);
    assert.equal(mouse.captured, false);
    assert.equal(mouse.leaked, 0);
    await page.mouse.move(40, 40);
    await page.mouse.down();
    await page.mouse.move(45, 40);
    await page.evaluate(() => fixture.canvas.releasePointerCapture(fixture.pointerId));
    await page.mouse.move(60, 40);
    await page.mouse.up();
    assert.deepEqual(await page.evaluate(() => fixture.calls.at(-1)), ['discard']);
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const first = { x: 40, y: 40, id: 1 };
    const second = { x: 80, y: 50, id: 2 };
    await touch('touchStart', [first]);
    await touch('touchMove', [{ ...first, x: 45 }]);
    await touch('touchStart', [{ ...first, x: 45 }, second]);
    await touch('touchMove', [
      { ...first, x: 50 },
      { ...second, x: 90 },
    ]);
    await touch('touchEnd', []);
    const navigation = await page.evaluate(() => ({
      snapshots: fixture.navigation,
      last: fixture.calls.at(-1),
      errors: fixture.errors,
    }));
    assert.deepEqual(navigation.last, ['discard']);
    assert.deepEqual(
      navigation.snapshots[0].map((point) => point.clientX),
      [45, 80],
    );
    assert.deepEqual(navigation.snapshots.at(-1), []);
    assert.deepEqual(navigation.errors, []);
    await page.mouse.move(40, 40);
    await page.mouse.down();
    await page.evaluate(() => fixture.binding.dispose());
    await page.mouse.up();
    const count = await page.evaluate(() => fixture.calls.length);
    await page.mouse.click(40, 40);
    assert.equal(await page.evaluate(() => fixture.calls.length), count);
    assert.deepEqual(await page.evaluate(() => fixture.calls.at(-1)), ['discard']);
  } finally {
    await page.close();
  }
}
