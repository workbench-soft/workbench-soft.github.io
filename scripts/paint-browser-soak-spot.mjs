import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { pixel } from './paint-browser-move.mjs';
import { sampleSoakMemory } from './paint-browser-soak-memory.mjs';
import { observeSpotEndurance, openSpotEndurance, spots } from './paint-browser-soak-spot-fixture.mjs';

function p95(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * 0.95) - 1];
}

export async function verifySpotEndurance(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  const context = page.context();
  const session = await context.newCDPSession(page);
  const browserSession = await browser.newBrowserCDPSession();
  try {
    await openSpotEndurance(page);
    const protectedPixel = await pixel(page, 50, 50);
    const dirty = [81, 57, 16, 255];
    const memory = () => sampleSoakMemory(session, browserSession);
    const baseline = await memory();
    await page.evaluate(observeSpotEndurance);
    const box = await page.locator('#image').boundingBox();
    const batches = [];
    for (let i = 0; i < spots.length; i += 12) {
      const durations = [];
      for (const { x, y } of spots.slice(i, i + 12)) {
        const start = performance.now();
        await page.mouse.click(box.x + (box.width * (x + 0.5)) / 4000, box.y + (box.height * (y + 0.5)) / 2000);
        durations.push(performance.now() - start);
        assert.ok((await pixel(page, x, y))[0] > 160, `Spot Healing repairs blemish at ${x},${y}`);
      }
      batches.push({ taps: i + 12, driverP95Ms: p95(durations), memory: await memory() });
    }
    const { reads, writes, events } = await page.evaluate(() => window.spotEndurance);
    const down = events.filter((event) => event.name === 'pointerdown');
    const up = events.filter((event) => event.name === 'pointerup');
    assert.equal(down.length, spots.length);
    assert.equal(up.length, spots.length);
    assert.ok(reads.length >= spots.length && Math.max(...reads) <= 122 ** 2, 'Spot Healing reads one brush and halo');
    assert.ok(
      writes.length >= spots.length && Math.max(...writes) <= 122 ** 2,
      'Spot Healing writes one bounded patch',
    );
    assert.deepEqual(await pixel(page, 50, 50), protectedPixel);
    const { x, y } = spots.at(-1);
    const repaired = await pixel(page, x, y);
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(page, x, y), dirty);
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, x, y), repaired);
    assert.deepEqual(errors, []);
    const report = {
      pixels: 8_000_000,
      brushSize: 24,
      baseline,
      batches,
      pointerDownP95Ms: p95(down.map((event) => event.ms)),
      pointerUpP95Ms: p95(up.map((event) => event.ms)),
      reads: reads.length,
      maxReadPixels: Math.max(...reads),
      writes: writes.length,
      maxWritePixels: Math.max(...writes),
    };
    console.log(JSON.stringify({ spotHealing: report }));
    return report;
  } finally {
    await session.detach();
    await browserSession.detach();
    await context.close();
  }
}
