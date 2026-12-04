export function runLocalInpaint(
  crop: HTMLCanvasElement,
  cropMask: HTMLCanvasElement,
  signal: AbortSignal,
  texture = false,
  blend = 'auto',
): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Repair cancelled.'));
      return;
    }
    const w = crop.width,
      h = crop.height;
    const pixels = crop.getContext('2d')!.getImageData(0, 0, w, h).data;
    const coverage = cropMask.getContext('2d')!.getImageData(0, 0, w, h).data;
    let worker: Worker | undefined;
    const cleanup = () => {
      worker?.terminate();
      signal.removeEventListener('abort', cancel);
    };
    const cancel = () => {
      cleanup();
      reject(new Error('Repair cancelled.'));
    };
    try {
      worker = new Worker(new URL('./inpaint-worker.js', location.href), { type: 'module' });
      signal.addEventListener('abort', cancel, { once: true });
      worker.onmessage = ({ data }) => {
        cleanup();
        if (data.error) reject(new Error(data.error));
        else {
          try {
            crop.getContext('2d')!.putImageData(new ImageData(data.result, w, h), 0, 0);
            resolve(crop);
          } catch (error) {
            reject(error);
          }
        }
      };
      worker.onerror = worker.onmessageerror = () => {
        cleanup();
        reject(new Error('Local repair worker failed.'));
      };
      worker.postMessage({ w, h, pixels, coverage, texture, blend }, [
        pixels.buffer as ArrayBuffer,
        coverage.buffer as ArrayBuffer,
      ]);
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}
