import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';

export async function verifyRasterCommits(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await page.evaluate(async () => {
      const { awaitPaintPort } = await import('/paint/modules/paint-port-registry.js');
      window.rasterCommits = [];
      await new Promise((resolve) => {
        awaitPaintPort(document, 'raster-commits', (port) => {
          window.stopRasterCommits = port.subscribe((commit) => window.rasterCommits.push(commit));
          resolve();
        });
      });
    });
    await page.locator('[data-tool="brush"]').click();
    await page.locator('#color').fill('#123456');
    await page.locator('#size').fill('20');
    await page.locator('#opacity').fill('100');
    await drag(page, { x: 300, y: 200 }, { x: 500, y: 200 });
    const summary = await page.evaluate(() => {
      const commits = window.rasterCommits;
      const width = document.getElementById('image').width;
      const covers = (x, y) =>
        commits[0].patch.runs.some(
          (run) => run.start <= y * width + x && run.start + run.rgba.length / 4 > y * width + x,
        );
      return { count: commits.length, kind: commits[0].kind, start: covers(300, 200), end: covers(500, 200) };
    });
    assert.deepEqual(summary, { count: 1, kind: 'brush', start: true, end: true });
    await page.locator('#undo').click();
    assert.equal(await page.evaluate(() => window.rasterCommits.length), 1, 'local undo is not a new stroke');
    await page.locator('[data-tool="fill"]').click();
    await page.locator('#color').fill('#ff0000');
    await drag(page, { x: 300, y: 200 }, { x: 300, y: 200 });
    assert.deepEqual(await page.evaluate(() => window.rasterCommits.map((commit) => commit.kind)), ['brush', 'fill']);
    await page.evaluate(() => window.stopRasterCommits());
    await page.locator('[data-tool="brush"]').click();
    await page.locator('#color').fill('#0000ff');
    await drag(page, { x: 300, y: 250 }, { x: 500, y: 250 });
    assert.equal(await page.evaluate(() => window.rasterCommits.length), 2);
    console.log('Raster commit port publishes one bounded operation per completed gesture and fill');
  } finally {
    await page.close();
  }
}
