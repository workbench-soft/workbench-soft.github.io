import { validExportSize, exportFilename, encodeExport } from './export-image.js';

type Options = Parameters<typeof encodeExport>[1];
type Ports = {
  image: CanvasImageSource;
  makeCanvas: () => HTMLCanvasElement;
  maxPixels: number;
  say: (message: string) => void;
  saveBlob: (blob: Blob, name: string) => void;
};
export type ExportResult = { status: 'saved' | 'cancelled' } | { status: 'error'; message: string };

export function createExportJob({ image, makeCanvas, maxPixels, say, saveBlob }: Ports) {
  let active: symbol | null = null;
  return {
    isBusy: () => active !== null,
    cancel() {
      active = null;
    },
    async submit(name: string, options: Options): Promise<ExportResult> {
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
        say('Exported ' + w + ' × ' + h + ' px · ' + filename.split('.').at(-1)!.toUpperCase());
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
