import assert from 'node:assert/strict';
import { openLiquifySoak } from './paint-browser-soak-liquify-fixture.mjs';
import { sampleSoakMemory } from './paint-browser-soak-memory.mjs';

function exerciseLiquifyBatch(batch) {
  const { session } = window.liquifySoak;
  const brush = { mode: 'push', size: 128, strength: 0.8, feather: 0.6 };
  const timings = [];
  for (let index = 0; index < 12; index++) {
    const x = 304 + (index % 6) * 256;
    const y = 250 + batch * 400 + Math.floor(index / 6) * 160;
    session.stroke.begin({ x, y }, brush);
    for (let step = 1; step <= 8; step++) {
      const start = performance.now();
      const dirty = session.stroke.move({ x: x + step * 32, y: y + step });
      if (!dirty) throw new Error('The stroke did not update the preview.');
      timings.push(performance.now() - start);
    }
    session.stroke.finish();
  }
  timings.sort((a, b) => a - b);
  return { moves: timings.length, p95MoveMs: timings[Math.ceil(timings.length * 0.95) - 1] };
}

export async function verifyLiquifyEndurance(browser, url) {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  try {
    await page.goto(url);
    const pageSession = await page.context().newCDPSession(page);
    const browserSession = await browser.newBrowserCDPSession();
    try {
      await page.evaluate(openLiquifySoak);
      const memory = () => sampleSoakMemory(pageSession, browserSession);
      const baseline = await memory();
      const batches = [];
      for (let batch = 0; batch < 4; batch++) {
        const timings = await page.evaluate(exerciseLiquifyBatch, batch);
        batches.push({ strokes: (batch + 1) * 12, ...timings, memory: await memory() });
      }
      const raster = await page.evaluate(() => {
        const { reads, writes, allocations, session, matchesSource, dispose } = window.liquifySoak;
        const counts = structuredClone({ reads, writes, allocations });
        const changed = !matchesSource(300, 200);
        const outside = matchesSource(2050, 200);
        session.cancel();
        const restored = matchesSource(300, 200);
        dispose();
        return { ...counts, changed, outside, restored };
      });
      for (const read of Object.values(raster.reads)) {
        assert.ok(read.count > 0 && read.maxSide <= 64, 'Liquify source and selection reads fit within one tile');
      }
      assert.ok(raster.writes.count >= 384 && raster.writes.maxSide <= 130, 'Preview writes fit the brush footprint');
      assert.deepEqual(raster.allocations, raster.writes, 'Preview patch allocations match the bounded writes');
      assert.ok(raster.changed, 'The selected sample changes during preview');
      assert.ok(raster.outside, 'The unselected sample stays unchanged');
      assert.ok(raster.restored, 'Cancel restores the selected sample byte for byte');
      const report = { pixels: 8_000_000, brushSize: 128, baseline, batches, raster, released: await memory() };
      console.log(JSON.stringify({ liquify: report }));
      return report;
    } finally {
      await pageSession.detach();
      await browserSession.detach();
    }
  } finally {
    await page.close();
  }
}
