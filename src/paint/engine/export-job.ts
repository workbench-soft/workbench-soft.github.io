import { rasterLimitText } from './raster-limits.js';
import { validExportSize, exportFilename, prepareExport, type ExportImagePorts } from './export-image.js';

type Options = Parameters<typeof prepareExport>[1];
type Ports = {
  image: CanvasImageSource;
  makeCanvas: () => HTMLCanvasElement;
  maxPixels: number;
  say: (message: string) => void;
  saveBlob: (blob: Blob, name: string) => void;
  loadRgbaPng?: ExportImagePorts['loadRgbaPng'];
};
export type ExportResult = { status: 'saved' | 'cancelled' } | { status: 'error'; message: string };
type Job = {
  filename: string;
  w: number;
  h: number;
  prepared: ReturnType<typeof prepareExport>;
  resolve: (result: ExportResult) => void;
};
const failed = (error: unknown): ExportResult => ({
  status: 'error',
  message: error instanceof Error ? error.message : 'Could not export image.',
});

export function createExportJob({ image, makeCanvas, maxPixels, say, saveBlob, loadRgbaPng }: Ports) {
  let active: Job | null = null;
  let running = false;
  let queued: Job | null = null;

  async function run(job: Job) {
    running = true;
    let result: ExportResult = { status: 'cancelled' };
    try {
      const blob = await job.prepared.encode();
      if (active === job) {
        saveBlob(blob, job.filename);
        say('Exported ' + job.w + ' × ' + job.h + ' px · ' + job.filename.split('.').at(-1)!.toUpperCase());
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
    async submit(name: string, options: Options): Promise<ExportResult> {
      if (active) return { status: 'cancelled' };
      const { w, h, mime } = options;
      if (!validExportSize(w, h, maxPixels))
        return {
          status: 'error',
          message: 'Choose up to ' + rasterLimitText(maxPixels).replace(' px ', ' pixels ') + '.',
        };
      try {
        const filename = exportFilename(name, mime);
        // Capture the exact submitted pixels even while a cancelled encoder finishes.
        const prepared = prepareExport(image, options, makeCanvas, { loadRgbaPng });
        return new Promise<ExportResult>((resolve) => {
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
