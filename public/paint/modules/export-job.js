// Generated from src/paint/engine/export-job.ts. Do not edit directly.
import { rasterLimitText } from './raster-limits.js';
import { validExportSize, exportFilename, prepareExport } from './export-image.js';
const failed = (error) => ({
  status: 'error',
  message: error instanceof Error ? error.message : 'Could not export image.',
});
export function createExportJob({ image, makeCanvas, maxPixels, say, saveBlob, loadRgbaPng }) {
  let active = null;
  let running = false;
  let queued = null;
  async function run(job) {
    running = true;
    let result = { status: 'cancelled' };
    try {
      const blob = await job.prepared.encode();
      if (active === job) {
        saveBlob(blob, job.filename);
        say('Exported ' + job.w + ' × ' + job.h + ' px · ' + job.filename.split('.').at(-1).toUpperCase());
        result = { status: 'saved' };
      }
    } catch (error) {
      if (active === job) result = failed(error);
    } finally {
      if (active === job) active = null;
      running = false;
      job.resolve(result);
      const next = queued;
      queued = null;
      if (next) void run(next);
    }
  }
  return {
    isBusy: () => active !== null,
    cancel() {
      active = null;
      if (queued) {
        const cancelled = queued;
        queued = null;
        cancelled.prepared.dispose();
        cancelled.resolve({ status: 'cancelled' });
      }
    },
    async submit(name, options) {
      if (active) return { status: 'cancelled' };
      const { w, h, mime } = options;
      if (!validExportSize(w, h, maxPixels))
        return {
          status: 'error',
          message: 'Choose up to ' + rasterLimitText(maxPixels).replace(' px ', ' pixels ') + '.',
        };
      try {
        const filename = exportFilename(name, mime);
        const prepared = prepareExport(image, options, makeCanvas, { loadRgbaPng });
        return new Promise((resolve) => {
          const job = { filename, w, h, prepared, resolve };
          active = job;
          if (running) queued = job;
          else void run(job);
        });
      } catch (error) {
        return failed(error);
      }
    },
  };
}
