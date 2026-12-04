// Generated from src/paint/engine/neural-upscale.ts. Do not edit directly.
import { copyRasterSurface, createRasterSurface } from './raster-surface.js';
import { startNeuralUpscaleWorker } from './neural-upscale-worker.js';
import { upscalePlan } from './upscale-plan.js';
export async function runNeuralUpscale(request, jobs, ports) {
  const task = jobs.begin('Preparing saved model…');
  if (!task) return;
  try {
    upscalePlan(request.image.width, request.image.height, request.scale);
    await ports.refresh();
    if (!task.current()) return;
    const report = (label) => (bytes, total) => {
      if (!task.current()) return;
      const feedback = ports.downloadFeedback(label, bytes, total);
      task.feedback({ status: feedback.downloadStatus, progress: feedback.downloadProgress });
    };
    const bytes = await ports.model(task.signal, report(request.label));
    if (!task.current()) return;
    const runtime = await ports.runtime(task.signal, report('Neural runtime'));
    if (!task.current()) return;
    const { width, height } = request.image;
    upscalePlan(width, height, request.scale);
    const before = copyRasterSurface(ports.makeCanvas, request.image, width, height, true);
    const pixels = before.context.getImageData(0, 0, width, height).data;
    const worker = ports.worker();
    if (!task.own(worker)) return;
    task.feedback({ status: 'Starting local neural upscaler…', progress: null });
    startNeuralUpscaleWorker(
      worker,
      { model: request.model, bytes, runtime, pixels, w: width, h: height, scale: request.scale },
      {
        current: task.current,
        error: task.fail,
        result({ width, height, pixels }) {
          try {
            const image = ports.imageData(pixels, width, height);
            const result = createRasterSurface(ports.makeCanvas, width, height);
            result.context.putImageData(image, 0, 0);
            task.complete(
              result.canvas,
              before.canvas,
              'Ready: ' + width + ' × ' + height + ' px. Original layers are unchanged.',
            );
          } catch (error) {
            task.fail(error);
          }
        },
        progress: (status, progress) => task.feedback({ status, progress }),
      },
    );
  } catch (error) {
    task.fail(error);
  }
}
