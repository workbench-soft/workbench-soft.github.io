import assert from 'node:assert/strict';
export async function verifyCancelledExports(page) {
  const result = await page.evaluate(async () => {
    const { createExportJob } = await import('/paint/modules/export-job.js');
    const source = Object.assign(document.createElement('canvas'), { width: 4000, height: 2000 });
    const context = source.getContext('2d');
    const paint = (color) => {
      context.fillStyle = color;
      context.fillRect(0, 0, source.width, source.height);
    };
    const canvases = [];
    const saved = [];
    const messages = [];
    let release;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    let nativeCalls = 0;
    let pending = 0;
    let peakPending = 0;
    let peakBytes = 0;
    const bytes = () => canvases.reduce((sum, canvas) => sum + canvas.width * canvas.height * 4, 0);
    const makeCanvas = () => {
      const canvas = document.createElement('canvas');
      const native = canvas.toBlob.bind(canvas);
      canvas.toBlob = (callback, ...args) => {
        nativeCalls++;
        peakPending = Math.max(peakPending, ++pending);
        native(
          (blob) => {
            void gate.then(() => {
              pending--;
              callback(blob);
            });
          },
          ...args,
        );
      };
      canvases.push(canvas);
      return canvas;
    };
    const job = createExportJob({
      image: source,
      makeCanvas,
      maxPixels: 8_000_000,
      say: (message) => messages.push(message),
      saveBlob: (blob, name) => saved.push({ blob, name }),
    });
    const options = { w: 4000, h: 2000, mime: 'image/png', transparent: true, background: '#fff', quality: 1 };
    paint('#ff0000');
    const first = job.submit('old', options);
    job.cancel();
    const abandoned = [];
    for (let index = 0; index < 8; index++) {
      abandoned.push(job.submit('abandoned', options));
      peakBytes = Math.max(peakBytes, bytes());
      job.cancel();
    }
    paint('#00ff00');
    const latest = job.submit('latest', options);
    peakBytes = Math.max(peakBytes, bytes());
    paint('#0000ff');
    release();
    const results = await Promise.all([first, ...abandoned, latest]);
    const image = await createImageBitmap(saved[0].blob);
    const sample = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
    const ctx = sample.getContext('2d');
    try {
      ctx.drawImage(image, 0, 0, 1, 1, 0, 0, 1, 1);
      return {
        statuses: results.map((entry) => entry.status),
        nativeCalls,
        peakPending,
        peakBytes,
        remainingBytes: bytes(),
        filenames: saved.map((entry) => entry.name),
        messages: messages.length,
        busy: job.isBusy(),
        dimensions: [image.width, image.height],
        pixel: [...ctx.getImageData(0, 0, 1, 1).data],
        sourcePixel: [...context.getImageData(0, 0, 1, 1).data],
      };
    } finally {
      image.close();
      sample.width = sample.height = source.width = source.height = 0;
    }
  });
  assert.deepEqual(result.statuses, [...Array(9).fill('cancelled'), 'saved']);
  assert.equal(result.nativeCalls, 2);
  assert.equal(result.peakPending, 1);
  assert.equal(result.peakBytes, 64_000_000);
  assert.equal(result.remainingBytes, 0);
  assert.deepEqual(result.filenames, ['latest.png']);
  assert.equal(result.messages, 1);
  assert.equal(result.busy, false);
  assert.deepEqual(result.dimensions, [4000, 2000]);
  assert.deepEqual(result.pixel, [0, 255, 0, 255]);
  assert.deepEqual(result.sourcePixel, [0, 0, 255, 255]);
  return result;
}
