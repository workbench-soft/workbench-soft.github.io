import assert from 'node:assert/strict';

export async function verifyInpaintWorker(page) {
  const result = await page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const worker = new Worker('/paint/inpaint-worker.js', { type: 'module' });
        worker.onmessage = ({ data }) => {
          worker.terminate();
          if (data.error) reject(new Error(data.error));
          else resolve([...data.result]);
        };
        worker.onerror = (event) => {
          worker.terminate();
          reject(new Error(event.message));
        };
        const pixels = new Uint8ClampedArray([20, 70, 160, 255, 250, 0, 0, 255, 20, 70, 160, 255]);
        const coverage = new Uint8ClampedArray(12);
        coverage[7] = 255;
        worker.postMessage({ w: 3, h: 1, pixels, coverage }, [pixels.buffer, coverage.buffer]);
      }),
  );
  assert.deepEqual(result, [20, 70, 160, 255, 20, 70, 160, 255, 20, 70, 160, 255]);
  console.log('Local inpainting module worker passed');
}
