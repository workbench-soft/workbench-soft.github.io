import assert from 'node:assert/strict';
import { installPreviewProbe } from './paint-browser-correction-preview-probe.mjs';

export async function openCorrectionAnalysisFixture(browser, url, axe, fallback = false, previewMode, install) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
  try {
    await page.addInitScript((fallback) => {
      const NativeWorker = window.Worker;
      window.Worker = new Proxy(NativeWorker, {
        construct(target, args) {
          const scope = String(args[0]).includes('color-correction-scope');
          if (scope && fallback) throw new Error('Scope worker unavailable in this test');
          const worker = Reflect.construct(target, args);
          if (scope) {
            worker.addEventListener('message', (event) => {
              if (event.data?.result) document.documentElement.dataset.scopeWorkerReply = 'true';
            });
          }
          return worker;
        },
      });
    }, fallback);
    if (previewMode) await installPreviewProbe(page, previewMode);
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const fixture = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 100;
      canvas.height = 60;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'rgb(140,130,120)';
      ctx.fillRect(0, 0, 100, 60);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, 10, 60);
      ctx.clearRect(10, 0, 10, 60);
      ctx.fillStyle = 'rgb(220,40,90)';
      ctx.fillRect(20, 0, 10, 60);
      return {
        format: 'workbench-paint',
        version: 1,
        width: 100,
        height: 60,
        active: 0,
        layers: [
          {
            name: 'Neutral sample',
            visible: true,
            locked: false,
            opacity: 1,
            blend: 'source-over',
            png: canvas.toDataURL(),
          },
        ],
      };
    });
    await page.locator('#projectFile').setInputFiles({
      name: 'analysis.paint.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(fixture)),
    });
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
    if (install) await install(page);
    await page.locator('#colorCorrection').click();
    const dialog = page.getByRole('dialog', { name: 'Color correction' });
    await dialog.waitFor();
    if (axe) await page.addScriptTag({ path: axe });
    return {
      page,
      dialog,
      audit: async (label) => {
        const violations = await page.evaluate(async () => {
          const result = await window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
          });
          return result.violations.map((item) => item.id);
        });
        assert.deepEqual(violations, [], label);
      },
    };
  } catch (error) {
    await page.close();
    throw error;
  }
}
