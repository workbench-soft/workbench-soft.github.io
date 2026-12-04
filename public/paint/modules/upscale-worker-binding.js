// Generated from src/paint/engine/upscale-worker-binding.ts. Do not edit directly.
export function bindUpscaleWorker(worker, ports) {
  worker.onmessage = ({ data }) => {
    if (!ports.isCurrent()) return;
    if (data.error) {
      ports.onError(data.error);
    } else if (data.result) {
      try {
        const { width, height, pixels } = data.result;
        const canvas = ports.makeCanvas();
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').putImageData(new ImageData(pixels, width, height), 0, 0);
        ports.onResult(canvas);
      } catch (error) {
        ports.onError(error.message);
      }
    } else {
      ports.onProgress(data.message, data.value);
    }
  };
  worker.onerror = worker.onmessageerror = () => {
    if (!ports.isCurrent()) return;
    ports.onError('The neural runtime could not start. Try another browser or smaller image.');
  };
}
