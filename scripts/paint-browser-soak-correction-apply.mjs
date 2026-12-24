import assert from 'node:assert/strict';
import { openStackFixture } from './paint-browser-correction-stack-fixture.mjs';
import { sampleSoakMemory } from './paint-browser-soak-memory.mjs';
import { resourceArtwork } from './paint-browser-upscale-resources-support.mjs';
import { assertSamePng } from './paint-browser-png-pixels.mjs';

const size = { width: 4000, height: 2000 };
const exposure = 0.5;

// All channels in the fixture are above the linear sRGB toe and below clipping.
const exposed = (channel) =>
  Math.round(255 * (1.055 * (((channel / 255 + 0.055) / 1.055) ** 2.4 * 2 ** exposure) ** (1 / 2.4) - 0.055));

export async function verifyFullSizeCorrectionApply(browser, url) {
  const observations = [];
  for (const target of ['layer', 'composition']) {
    const f = await openStackFixture(browser, url, undefined, size);
    const errors = [];
    f.page.on('pageerror', (error) => errors.push(error.message));
    const pageSession = await f.page.context().newCDPSession(f.page);
    const browserSession = await browser.newBrowserCDPSession();
    const memory = () => sampleSoakMemory(pageSession, browserSession);
    try {
      const before = await resourceArtwork(f.page);
      assert.deepEqual([before.width, before.height], [size.width, size.height]);
      assert.equal(before.undo, true);
      await f.page.locator('#colorCorrectionTarget').selectOption(target);
      await f.open();
      const baseline = await memory();
      const started = performance.now();
      await f.editExposure(exposure);
      const elapsedMs = performance.now() - started;
      const afterApply = await memory();
      const after = await resourceArtwork(f.page);
      assert.notEqual(after.png, before.png);
      assert.equal(after.undo, false);
      assert.equal(after.redo, true);
      assert.deepEqual(await f.pixel(0, 0), [35, 65, 85].map(exposed).concat(255));
      assert.deepEqual(await f.pixel(3999, 1999), [185, 65, 85].map(exposed).concat(255));
      const saved = await f.save();
      await assertSamePng(f.page, saved.layers[0].png, f.project.layers[0].png);
      if (target === 'layer') {
        assert.equal(saved.layers[0].colorCorrection.recipe.values.exposure, exposure);
      } else {
        assert.equal(saved.compositionCorrection.records.length, 1);
        assert.equal(saved.compositionCorrection.records[0].recipe.values.exposure, exposure);
      }
      await f.page.locator('#undo').click();
      assert.equal((await resourceArtwork(f.page)).png, before.png);
      await f.page.locator('#redo').click();
      assert.equal((await resourceArtwork(f.page)).png, after.png);
      await f.load(saved);
      assert.equal((await resourceArtwork(f.page)).png, after.png);
      await f.open();
      assert.equal(await f.dialog().getByRole('spinbutton', { name: 'Exposure (EV) — Value' }).inputValue(), '0.5');
      assert.deepEqual(errors, []);
      observations.push({ target, ...size, elapsedMs, baseline, afterApply });
    } finally {
      await pageSession.detach();
      await browserSession.detach();
      await f.page.close();
    }
  }
  console.log(JSON.stringify({ fullSizeCorrectionApply: observations }));
  return observations;
}
