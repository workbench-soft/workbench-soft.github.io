import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { verifyLiquifyKeyboardBrush } from './paint-browser-liquify-keyboard.mjs';
import { installSessionFixture } from './paint-browser-liquify-session-fixture.mjs';

export async function verifyLiquifyMountedSession(browser) {
  const bundle = await build({
    stdin: {
      contents: `export { mountLiquifySession } from './src/paint/ui/liquify-session-mount.ts';
export { createLiquifyRasterSession } from './src/paint/engine/liquify-raster-session.ts';
export { createLiquifyLayerTransaction } from './src/paint/engine/liquify-layer-transaction.ts';`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    format: 'iife',
    globalName: 'liquifySession',
    platform: 'browser',
    target: 'es2022',
  });
  const page = await browser.newPage({ viewport: { width: 640, height: 480 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.setContent(`
      <label>Mode<select id="mode"><option value="push">Push</option><option value="bloat">Bloat</option></select></label>
      <button id="before" aria-pressed="false">Before</button><button id="apply">Apply</button><button id="cancel">Cancel</button>
      <main style="position:absolute;left:20px;top:60px;width:216px;height:120px;overflow:hidden;touch-action:none"></main>`);
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    await page.evaluate(installSessionFixture);
    await page.mouse.move(80, 110);
    await page.mouse.down();
    await page.mouse.move(122, 110, { steps: 4 });
    await page.mouse.up();
    assert.equal(await page.evaluate(() => sessionFixture.matchesOriginal()), false);
    await page.evaluate(() => {
      sessionFixture.remember();
    });
    await page.locator('#before').focus();
    await page.keyboard.press('Space');
    assert.equal(await page.evaluate(() => sessionFixture.matchesOriginal()), true);
    await page.mouse.click(88, 110);
    assert.equal(await page.evaluate(() => sessionFixture.matchesOriginal()), true);
    await page.locator('#before').focus();
    await page.keyboard.press('Space');
    assert.equal(await page.evaluate(() => sessionFixture.matchesFinished()), true);
    await page.locator('#apply').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => sessionFixture.commands.state.phase === 'prepared');
    assert.equal(await page.evaluate(() => sessionFixture.matchesFinished()), true);
    assert.equal(await page.locator('#mode').isDisabled(), true);
    await page.evaluate(() => sessionFixture.allowCommit());
    await page.locator('#apply').click();
    await page.waitForFunction(() => sessionFixture.commands.state.phase === 'closed');
    assert.deepEqual(
      await page.evaluate(() => ({
        commits: sessionFixture.commits,
        detached: sessionFixture.canvas.parentNode === null,
        pixels: sessionFixture.matchesFinished(),
      })),
      { commits: 1, detached: true, pixels: true },
    );
    await page.evaluate(installSessionFixture);
    await page.locator('#mode').selectOption('bloat');
    await page.mouse.click(88, 110);
    assert.equal(await page.evaluate(() => sessionFixture.matchesOriginal()), false);
    await page.locator('#cancel').click();
    assert.deepEqual(
      await page.evaluate(() => ({
        commits: sessionFixture.commits,
        detached: sessionFixture.canvas.parentNode === null,
        pixels: sessionFixture.matchesOriginal(),
      })),
      { commits: 0, detached: true, pixels: true },
    );
    await page.evaluate(installSessionFixture);
    await verifyLiquifyKeyboardBrush(page);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
