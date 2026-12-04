import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

// Deterministic test workers exercise result capture/storage/projection only.
// They are not model inference and provide no provider or image-quality evidence.
export async function installVersionedWorkers(context, url) {
  const origin = new URL(url).origin;
  const model = Buffer.from('Paint versioned browser fixture model');
  const hash = createHash('sha256').update(model).digest('hex');
  const catalogue = (await readFile('public/paint/modules/model-config.js', 'utf8'))
    .replace(/hash: '[a-f0-9]{64}'/g, `hash: '${hash}'`)
    .replace(/bytes:\s*\d+/g, `bytes: ${model.byteLength}`);
  await context.route(origin + '/paint/modules/model-config.js', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: catalogue }),
  );
  for (const pattern of [
    'https://huggingface.co/skillsafe-ai/**',
    'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/**',
  ])
    await context.route(pattern, (route) =>
      route.fulfill({
        contentType: 'application/octet-stream',
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: model,
      }),
    );
  await context.route(origin + '/paint/upscale-worker.js', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `
    self.onmessage = ({data}) => {
      const width = data.w * data.scale, height = data.h * data.scale;
      const pixels = new Uint8ClampedArray(width * height * 4);
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
        const from = (Math.floor(y / data.scale) * data.w + Math.floor(x / data.scale)) * 4;
        pixels.set(data.pixels.subarray(from, from + 4), (y * width + x) * 4);
      }
      self.postMessage({result: {width, height, pixels}}, [pixels.buffer]);
    };`,
    }),
  );
  await context.route(origin + '/paint/inpaint-worker.js', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `
    self.onmessage = ({data}) => {
      const result = new Uint8ClampedArray(data.pixels);
      for (let i = 0; i < data.w * data.h; i++) if (data.coverage[i * 4 + 3]) result.set([24, 182, 220, 255], i * 4);
      self.postMessage({result}, [result.buffer]);
    };`,
    }),
  );
}
