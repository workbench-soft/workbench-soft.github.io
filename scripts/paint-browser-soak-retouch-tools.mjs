import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { pixel } from './paint-browser-move.mjs';
import { chooseRetouchTool, setRetouchBrush } from './paint-browser-retouch-raster.mjs';
import { sampleSoakMemory } from './paint-browser-soak-memory.mjs';
import { hookFrames, observeRetouchStrokes, p95 } from './paint-browser-soak-retouch-observer.mjs';
import { openSpotEndurance, spots } from './paint-browser-soak-spot-fixture.mjs';

const size = 64;
const strokes = 12;
// The probe pixel sits on the dark spot for Healing and on the skin beside it for the others.
// Smoothing can move green and blue and leave red, so it compares the whole pixel.
const tools = [
  { tool: 'healing', strength: 100, halo: 8, dx: 0, changed: ([after], [before]) => after > before + 60 },
  { tool: 'smoothing', strength: 100, halo: 20, dx: 12, changed: (after, before) => String(after) !== String(before) },
  { tool: 'dodge', strength: 50, halo: 0, dx: 12, changed: ([after], [before]) => after > before },
  { tool: 'burn', strength: 50, halo: 0, dx: 12, changed: ([after], [before]) => after < before },
];

async function exerciseTool(page, entry, targets, point) {
  await chooseRetouchTool(page, entry.tool);
  await setRetouchBrush(page, { size, strength: entry.strength, feather: 50 });
  if (entry.tool === 'healing') {
    await page.locator('#sample').click();
    await page.mouse.click(...point(200, 150));
  }
  await page.evaluate(() => window.retouchStrokes.reset());
  for (const { x, y } of targets) {
    const before = await pixel(page, x + entry.dx, y);
    await page.mouse.move(...point(x - 50, y));
    await page.mouse.down();
    await page.mouse.move(...point(x + 50, y), { steps: 10 });
    await page.mouse.up();
    const after = await pixel(page, x + entry.dx, y);
    assert.ok(entry.changed(after, before), `${entry.tool} changes ${x},${y}: ${before} to ${after}`);
  }
  const { reads, writes, down, move, up, frames } = await page.evaluate(() => window.retouchStrokes.read());
  const limit = (size + 2 + entry.halo * 2) ** 2;
  assert.equal(down.length, strokes);
  assert.equal(up.length, strokes);
  assert.ok(
    reads.length >= strokes * 6 && Math.max(...reads) <= limit,
    `${entry.tool} reads one brush and halo: ${Math.max(...reads)} of ${limit}`,
  );
  assert.ok(writes.length >= strokes * 6 && Math.max(...writes) <= limit, `${entry.tool} writes one brush and halo`);
  return {
    tool: entry.tool,
    pointerDownP95Ms: p95(down),
    pointerMoveP95Ms: p95(move),
    frameP95Ms: p95(frames),
    pointerUpP95Ms: p95(up),
    moves: move.length,
    frames: frames.length,
    reads: reads.length,
    maxReadPixels: Math.max(...reads),
    maxWritePixels: Math.max(...writes),
  };
}

// R04c and R05d: real strokes on a 4000 x 2000 raster with bounded reads and writes.
export async function verifyRetouchToolEndurance(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  const context = page.context();
  const session = await context.newCDPSession(page);
  const browserSession = await browser.newBrowserCDPSession();
  try {
    await page.addInitScript(hookFrames);
    await page.reload();
    await page.locator('#layerList .layer-row').first().waitFor();
    await openSpotEndurance(page, spots.slice(strokes, strokes * 2));
    const memory = () => sampleSoakMemory(session, browserSession);
    const outside = await pixel(page, 3900, 1950);
    const baseline = await memory();
    await page.evaluate(observeRetouchStrokes);
    const box = await page.locator('#image').boundingBox();
    const point = (x, y) => [box.x + (box.width * (x + 0.5)) / 4000, box.y + (box.height * (y + 0.5)) / 2000];
    const results = [];
    for (const [i, entry] of tools.entries()) {
      const targets = spots.slice(i * strokes, (i + 1) * strokes);
      results.push({ ...(await exerciseTool(page, entry, targets, point)), memory: await memory() });
    }
    assert.deepEqual(await pixel(page, 3900, 1950), outside);
    const { x, y } = spots.at(-1);
    const burned = await pixel(page, x + 12, y);
    await page.locator('#undo').click();
    assert.notDeepEqual(await pixel(page, x + 12, y), burned);
    await page.locator('#redo').click();
    assert.deepEqual(await pixel(page, x + 12, y), burned);
    assert.deepEqual(errors, []);
    const report = { pixels: 8_000_000, brushSize: size, strokesPerTool: strokes, baseline, results };
    console.log(JSON.stringify({ retouchTools: report }));
    return report;
  } finally {
    await session.detach();
    await browserSession.detach();
    await context.close();
  }
}
