import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';
import { prepareProjectRasterBenchmark } from './paint-project-raster-benchmark-fixtures.mjs';

const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const { server, url } = await startPaintServer();
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
  const fixtures = await prepareProjectRasterBenchmark(page);
  const samples = await page.evaluate(async () => {
    const png = window.paintRasterFixtures.large.url;
    const end = png.length - (png.endsWith('==') ? 2 : png.endsWith('=') ? 1 : 0);
    const candidates = {
      negativeSearch: (part) => !/[^A-Za-z0-9+/]/.test(part),
      positiveAbsoluteEnd: (part) => /^[A-Za-z0-9+/]*(?![\s\S])/.test(part),
      positiveMatchLength: (part) => /^[A-Za-z0-9+/]*/.exec(part)[0].length === part.length,
    };
    const results = [];
    for (const [name, valid] of Object.entries(candidates)) {
      for (const text of ['', 'Aa0+/', 'ABCD']) if (!valid(text)) throw Error(name + ' rejects valid input');
      for (const text of ['A\n', '\nA', 'A\r', 'A$', 'A=', 'A_', 'Aé', 'A😀']) {
        if (valid(text)) throw Error(name + ' accepts invalid input');
      }
      const run = () => {
        for (let offset = 22; offset < end; offset += 128 * 1024) {
          if (!valid(png.slice(offset, Math.min(end, offset + 128 * 1024)))) throw Error('Invalid fixture');
        }
      };
      run();
      const times = [];
      for (let round = 0; round < 7; round++) {
        await new Promise(requestAnimationFrame);
        const start = performance.now();
        run();
        times.push(performance.now() - start);
      }
      const sorted = [...times].sort((a, b) => a - b);
      results.push({ name, samplesMs: times, medianMs: sorted[3], maxMs: sorted.at(-1) });
    }
    return results;
  });
  const report = {
    browser: browser.version(),
    fixture: fixtures.large,
    chunkBytes: 128 * 1024,
    samples,
    scope:
      'Encoding scan only; same real PNG and chunk size. Excludes PNG header checks, cooperative yielding and decode.',
  };
  const json = JSON.stringify(report, null, 2) + '\n';
  if (process.argv[2]) await writeFile(process.argv[2], json);
  console.log(json);
} finally {
  await browser.close();
  server.close();
}
