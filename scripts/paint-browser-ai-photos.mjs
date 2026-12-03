import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';

const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const { server, url } = await startPaintServer({
  instrumentWorker(source) {
    const anchor = 'const mask = bestObjectMask(masks.data, outputs.iou_scores.data, w, h, x, y);';
    assert.ok(source.includes(anchor), 'candidate diagnostic injection anchor');
    return source.replace(
      anchor,
      'self.postMessage({ id, phase: "candidates", candidates: masks.data, scores: outputs.iou_scores.data });\n    ' +
        anchor,
    );
  },
});
const root = process.env.PAINT_PHOTO_FIXTURES;
const png = async (file) => 'data:image/png;base64,' + (await readFile(join(root, file))).toString('base64');
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(url);
  for (const name of ['FudanPed00001', 'FudanPed00046']) {
    const image = await png('PNGImages/' + name + '.png');
    const truth = await png('PedMasks/' + name + '_mask.png');
    const result = await page.evaluate(
      async ({ image, truth }) => {
        const decode = async (src) => {
          const element = new Image();
          element.src = src;
          await element.decode();
          return element;
        };
        const photo = await decode(image);
        const annotation = await decode(truth);
        const scale = Math.min(1, 1024 / Math.max(photo.width, photo.height));
        const w = Math.round(photo.width * scale);
        const h = Math.round(photo.height * scale);
        if (photo.width !== annotation.width || photo.height !== annotation.height)
          throw new Error('Mask size mismatch');
        const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
        const ctx = canvas.getContext('2d');
        ctx.drawImage(photo, 0, 0, w, h);
        const rgba = ctx.getImageData(0, 0, w, h).data;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(annotation, 0, 0, w, h);
        const labels = ctx.getImageData(0, 0, w, h).data;
        const ids = new Uint32Array(w * h);
        const counts = new Map();
        for (let i = 0; i < ids.length; i++) {
          const offset = i * 4;
          const id = (labels[offset] << 16) | (labels[offset + 1] << 8) | labels[offset + 2];
          ids[i] = id;
          if (id !== 0) counts.set(id, (counts.get(id) ?? 0) + 1);
        }
        const largest = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
        if (!largest) throw new Error('No annotated foreground');
        // Select a deterministic interior prompt, farthest from the annotated boundary.
        const distance = new Uint16Array(ids.length);
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const i = y * w + x;
            if (ids[i] === largest) {
              distance[i] = 1 + Math.min(x ? distance[i - 1] : 0, y ? distance[i - w] : 0);
            }
          }
        }
        let point = 0;
        for (let y = h - 1; y >= 0; y--) {
          for (let x = w - 1; x >= 0; x--) {
            const i = y * w + x;
            if (distance[i]) {
              distance[i] = Math.min(
                distance[i],
                1 + Math.min(x + 1 < w ? distance[i + 1] : 0, y + 1 < h ? distance[i + w] : 0),
              );
              if (distance[i] > distance[point]) point = i;
            }
          }
        }
        const x = point % w;
        const y = Math.floor(point / w);
        const worker = new Worker(new URL('./smart-selection-worker.js', location.href), { type: 'module' });
        try {
          return await new Promise((resolve, reject) => {
            const candidateMetrics = [];
            const timeout = setTimeout(() => reject(new Error('Photo inference timed out')), 180000);
            worker.onerror = (event) => {
              clearTimeout(timeout);
              reject(new Error(event.message));
            };
            worker.onmessage = ({ data }) => {
              if (data.phase === 'candidates') {
                for (let c = 0; c < data.scores.length; c++) {
                  let intersection = 0;
                  let union = 0;
                  let area = 0;
                  for (let i = 0; i < ids.length; i++) {
                    const expected = ids[i] === largest;
                    const actual = Boolean(data.candidates[c * ids.length + i]);
                    if (actual) area++;
                    if (actual && expected) intersection++;
                    if (actual || expected) union++;
                  }
                  candidateMetrics.push({
                    score: data.scores[c],
                    area,
                    iou: union ? intersection / union : 0,
                    containsPrompt: Boolean(data.candidates[c * ids.length + point]),
                  });
                }
              }
              if (data.phase) return;
              clearTimeout(timeout);
              let intersection = 0;
              let union = 0;
              const mask = data.mask;
              for (let i = 0; i < ids.length; i++) {
                const expected = ids[i] === largest;
                const actual = Boolean(mask?.[i]);
                if (actual && expected) intersection++;
                if (actual || expected) union++;
              }
              resolve({
                error: data.error ?? null,
                fallback: data.fallback ?? false,
                maskSize: mask?.length ?? 0,
                expectedSize: ids.length,
                prompt: mask?.[point] ?? 0,
                iou: union ? intersection / union : 0,
                candidates: candidateMetrics,
                x,
                y,
              });
            };
            worker.postMessage({ id: 1, key: 'photo', w, h, x, y, method: 'ai', rgba });
          });
        } finally {
          worker.terminate();
        }
      },
      { image, truth },
    );
    console.log('Annotated photo segmentation:', name, JSON.stringify(result));
    assert.equal(result.error, null);
    assert.equal(result.fallback, false);
    assert.equal(result.maskSize, result.expectedSize);
    assert.equal(result.prompt, 255);
    assert.ok(result.iou >= 0.5, name + ' foreground mask IoU must be at least 0.5');
  }
} finally {
  await browser?.close();
  server.close();
}
