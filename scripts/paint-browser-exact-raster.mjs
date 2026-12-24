import { createRequire } from 'node:module';
import { join } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';
import { readArtwork, pixelDifference } from './paint-browser-exact-fixture.mjs';
import { calculatedTools } from './paint-browser-exact-tools.mjs';
import { inputRounding, knownPixels, openKnownLayers, size } from './paint-browser-exact-expected.mjs';
import { softRectCoverage, strokeCoverage } from './paint-browser-exact-coverage.mjs';
import { blendModes, blendPixel, erasePixel, premultiplied } from './paint-browser-exact-formulas.mjs';
import { drawnOnce, moved, resized, turned } from './paint-browser-exact-matrix.mjs';
const engine = process.argv[2] ?? 'chromium';
const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { server, url } = await startPaintServer();
const browser = await require('playwright')[engine].launch();
console.log('MEASURE', engine, browser.version());
const open = async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
  return page;
};
const box = [{ x: 30, y: 20 }, { x: 90, y: 80 }];
const [A, B] = [{ x: 15, y: 25 }, { x: 100, y: 75 }];
const paint = [0xd0, 0x20, 0x50, 255];
const at = (c, i) => c(i % size.width, Math.floor(i / size.width));
const over = (c) => (p, i) => blendPixel(p, paint, 'source-over', at(c, i));
const erase = (c) => (p, i) => erasePixel(p, at(c, i));
const line = strokeCoverage(A, B, 14, 0.4), wide = strokeCoverage(A, B, 30);
const [s8, s7, s9, s0] = [8, 7, 9, 0].map((f) => softRectCoverage(...box, f));
const wrong = {
  'feathered brush at 60%': { 'opacity 63': over((x, y) => line(x, y) * 0.63), 'opacity 57': over((x, y) => line(x, y) * 0.57) },
  'eraser at 35%': { 'opacity 38': erase((x, y) => wide(x, y) * 0.38), 'opacity 32': erase((x, y) => wide(x, y) * 0.32) },
  'brush at 70% in a soft selection': { 'feather 7': over((x, y) => wide(x, y) * s7(x, y) * 0.7), 'feather 9': over((x, y) => wide(x, y) * s9(x, y) * 0.7), 'no feather': over((x, y) => wide(x, y) * s0(x, y) * 0.7), 'no mask': over((x, y) => wide(x, y) * 0.7) },
  'fill at 55% in a soft selection': { 'feather 7': over((x, y) => s7(x, y) * 0.55), 'feather 9': over((x, y) => s9(x, y) * 0.55), 'no mask': over(() => 0.55) },
  'clear a soft selection': { 'feather 7': erase(s7), 'feather 9': erase(s9), 'feather 6': erase(softRectCoverage(...box, 6)), 'no mask': erase(() => 1) },
};
const f1 = (a) => a.map((v) => v.toFixed(1)).join(',');
function report(label, art, expected, slack = () => 0) {
  let worst = { e: -1 }, ex = { x: -99 }, over = [0, 0, 0, 0, 0];
  const cuts = [2, 3.5, 5, 7, 10];
  for (let i = 0; i < size.width * size.height; i++) {
    const got = premultiplied([...art.subarray(i * 4, i * 4 + 4)]);
    const want = expected(i);
    const e = Math.max(...got.map((v, k) => Math.abs(v - want[k])));
    const x = e - slack(i);
    const s = { e, x, at: (i % size.width) + ',' + Math.floor(i / size.width), got, want };
    if (e > worst.e) worst = s;
    if (x > ex.x) ex = s;
    cuts.forEach((c, k) => (over[k] += x > c));
  }
  const show = (s) => `${s.e.toFixed(2)} (excess ${s.x.toFixed(2)}) @${s.at} want ${f1(s.want)} got ${f1(s.got)}`;
  console.log(`${label} | worst ${show(worst)} | worst excess ${show(ex)} | over ${cuts}: ${over}`);
}
const attempt = async (name, fn) => {
  const page = await open();
  try { await fn(page); } catch (e) { console.log('FAILED', name, String(e.message).slice(0, 400)); } finally { await page.close(); }
};
for (const opaque of [true, false]) await attempt('blend', async (page) => {
  const [b, s] = [knownPixels(0, opaque), knownPixels(3, opaque)];
  await openKnownLayers(page, [b, s]);
  for (const pct of [100, 60]) {
    await page.locator('#layerOpacity').fill(String(pct));
    await page.locator('#layerOpacity').blur();
    for (const mode of blendModes) {
      await page.locator('#layerBlend').selectOption(mode);
      report(`BLEND ${opaque ? 'opaque' : 'transl'} ${pct} ${mode}`, await readArtwork(page),
        (i) => blendPixel(b[i], s[i], mode, pct / 100), (i) => inputRounding(b[i], s[i], mode, pct / 100));
      if (!opaque) report(`BLEND1 ${pct} ${mode}`, await readArtwork(page),
        (i) => blendPixel(b[i], s[i], mode, pct / 100), (i) => inputRounding(b[i], s[i], mode, pct / 100, 1));
      if (pct === 60) report(`WRONG ${opaque} 64% ${mode}`, await readArtwork(page),
        (i) => blendPixel(b[i], s[i], mode, 0.64), (i) => inputRounding(b[i], s[i], mode, 0.64, 1));
    }
  }
});
await attempt('pointer', async (page) => {
  await openKnownLayers(page, [knownPixels(1, false)]);
  await page.evaluate(() => { window.pts = []; for (const t of ['pointerdown', 'pointerup']) addEventListener(t, (e) => window.pts.push([t, e.clientX, e.clientY]), true); });
  console.log('POINTER blur', await page.evaluate(() => { const c = document.createElement('canvas').getContext('2d'); return typeof c.filter; }), 'stage', JSON.stringify(await page.locator('#stage').boundingBox()));
  await page.locator('[data-tool="brush"]').click();
  await page.evaluate(() => (window.pts = []));
  const box = await page.locator('#stage').boundingBox();
  await page.mouse.move(box.x + 15.3, box.y + 25.3); await page.mouse.down(); await page.mouse.move(box.x + 40.6, box.y + 40.6); await page.mouse.up();
  console.log('POINTER sent', box.x + 15.3, box.y + 25.3, box.x + 40.6, box.y + 40.6, 'got', JSON.stringify(await page.evaluate(() => window.pts)));
});
await attempt('load', async (page) => {
  const s = knownPixels(1, false);
  await openKnownLayers(page, [s]);
  report('LOAD', await readArtwork(page), (i) => premultiplied(s[i]));
});
await attempt('tools', async (page) => {
  const layer = knownPixels(1, false);
  await openKnownLayers(page, [layer]);
  for (const { name, run, expected } of calculatedTools) {
    await run(page);
    report('TOOL ' + name, await readArtwork(page), (i) => expected(layer[i], i));
    for (const [w, fn] of Object.entries(wrong[name] ?? {})) report(`WRONG ${name}: ${w}`, await readArtwork(page), (i) => fn(layer[i], i));
    await page.locator('#undo').click();
    if (await page.locator('#deselect').isEnabled()) await page.locator('#deselect').click();
  }
});
const block = { x: 40, y: 35, w: 40, h: 30 };
const source = knownPixels(3, true).map((p, i) => {
  const [x, y] = [i % size.width, Math.floor(i / size.width)];
  return x >= 40 && x < 80 && y >= 35 && y < 65 ? p : [0, 0, 0, 0];
});
await attempt('transforms', async (page) => {
  await openKnownLayers(page, [source]);
  await page.locator('[data-tool="transform"]').click();
  const original = await readArtwork(page);
  const press = async (keys) => {
    await page.locator('#stage').focus();
    for (const [k, n] of keys) for (let i = 0; i < n; i++) await page.keyboard.press(k);
    return readArtwork(page);
  };
  const diff = (l, a, b) => console.log('TRANSFORM', l, JSON.stringify(pixelDifference(a, b)));
  const undo = async () => {
    while (await page.locator('#undo').isEnabled()) await page.locator('#undo').click();
    diff('undo', await readArtwork(page), original);
  };
  const single = await press([['Shift+ArrowRight', 1]]);
  await undo();
  diff('10x1 vs 1x10', await press([['ArrowRight', 10]]), single);
  await undo();
  await press([['Shift+ArrowLeft', 6], ['Shift+ArrowUp', 5]]);
  diff('past edge back', await press([['Shift+ArrowRight', 6], ['Shift+ArrowDown', 5]]), original);
  await undo();
  await press([['Control+Shift+ArrowLeft', 3], ['Control+Shift+ArrowUp', 2]]);
  diff('shrunk regrown', await press([['Control+ArrowRight', 10], ['Control+Shift+ArrowRight', 2], ['Control+Shift+ArrowDown', 2]]), original);
  await undo();
  const all = [[turned(1), ']', 1], [moved(10, 0), 'Shift+ArrowRight', 1], [turned(-1), '[', 1], [resized(10, 0), 'Control+Shift+ArrowRight', 1]];
  for (const [l, m, k, n] of [['turn1', ...all[0]], ['move', ...all[1]], ['resize', ...all[3]]]) {
    diff('single ' + l, await press([[k, n]]), await drawnOnce(page, source, block, [m]));
    await undo();
  }
  const steps = [turned(3), moved(10, 0), turned(-1), resized(10, 0), turned(1)];
  const keys = [[']', 3], ['Shift+ArrowRight', 1], ['[', 1], ['Control+Shift+ArrowRight', 1], [']', 1]];
  const mixed = await press(keys);
  const once = await drawnOnce(page, source, block, steps);
  diff('mixed vs once', mixed, once);
  diff('once vs once', await drawnOnce(page, source, block, steps), once);
});
await browser.close();
server.close();
