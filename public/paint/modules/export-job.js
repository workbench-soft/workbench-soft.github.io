// Generated from src/paint/engine/export-job.ts. Do not edit directly.
import { validExportSize, exportFilename, encodeExport } from './export-image.js';
export function createExportJob({ image, makeCanvas, maxPixels, say, saveBlob }) {
  let active = null;
  return {
    isBusy: () => active !== null,
    cancel() {
      active = null;
    },
    async submit(name, options) {
      if (active) return { status: 'cancelled' };
      const { w, h, mime } = options;
      if (!validExportSize(w, h, maxPixels))
        return { status: 'error', message: 'Choose up to 8 megapixels and 8192 pixels per side.' };
      const token = Symbol();
      active = token;
      try {
        const filename = exportFilename(name, mime);
        const blob = await encodeExport(image, options, makeCanvas);
        if (active !== token) return { status: 'cancelled' };
        saveBlob(blob, filename);
        say('Exported ' + w + ' × ' + h + ' px · ' + filename.split('.').at(-1).toUpperCase());
        return { status: 'saved' };
      } catch (error) {
        if (active !== token) return { status: 'cancelled' };
        return { status: 'error', message: error instanceof Error ? error.message : 'Could not export image.' };
      } finally {
        if (active === token) active = null;
      }
    },
  };
}
