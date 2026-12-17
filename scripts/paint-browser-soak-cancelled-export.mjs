import { assertCancelledExportResults } from './paint-browser-soak-cancelled-export-results.mjs';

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
    const [gate, started] = [Promise.withResolvers(), Promise.withResolvers()];
    let encoderCalls = 0,
      pending = 0;
    let peakPending = 0;
    let peakBytes = 0;
    const bytes = () => canvases.reduce((sum, canvas) => sum + canvas.width * canvas.height * 4, 0);
    const NativeCompressionStream = window.CompressionStream;
    window.CompressionStream = class extends NativeCompressionStream {
      constructor(format) {
        super(format);
        encoderCalls++;
        peakPending = Math.max(peakPending, ++pending);
        const output = this.readable.pipeThrough(
          new TransformStream({
            async flush() {
              await gate.promise;
              pending--;
            },
          }),
        );
        Object.defineProperty(this, 'readable', { value: output });
        started.resolve();
      }
    };
    const makeCanvas = () => {
      const canvas = document.createElement('canvas');
      canvases.push(canvas);
      return canvas;
    };
    const job = createExportJob({
      image: source,
      makeCanvas,
      maxPixels: 8_000_000,
      loadRgbaPng: () => import('/paint/modules/export-rgba-png.js'),
      say: (message) => messages.push(message),
      saveBlob: (blob, name) => saved.push({ blob, name }),
    });
    const options = { w: 4000, h: 2000, mime: 'image/png', transparent: true, background: '#fff', quality: 1 };
    const sample = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
    const ctx = sample.getContext('2d');
    let image;
    try {
      paint('#ff0000');
      const first = job.submit('old', options);
      await Promise.race([
        started.promise,
        first.then(() => {
          throw Error('PNG compression did not start before completion.');
        }),
      ]);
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
      gate.resolve();
      const results = await Promise.all([first, ...abandoned, latest]);
      image = await createImageBitmap(saved[0].blob);
      ctx.drawImage(image, 0, 0, 1, 1, 0, 0, 1, 1);
      return {
        statuses: results.map((entry) => entry.status),
        encoderCalls,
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
      window.CompressionStream = NativeCompressionStream;
      image?.close();
      sample.width = sample.height = source.width = source.height = 0;
    }
  });
  return assertCancelledExportResults(result);
}
