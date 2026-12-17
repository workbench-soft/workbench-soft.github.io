import { validRasterSize } from './raster-limits.js';
const extensions: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

export function validExportSize(w: number, h: number, maxPixels: number) {
  return validRasterSize(w, h, maxPixels);
}

export function exportFilename(name: string, mime: string) {
  const extension = extensions[mime];
  if (!extension) throw Error('Unsupported image format.');
  const base =
    name
      .trim()
      .replace(/[\\/:*?"<>|]/g, '_')
      .replace(/\.(png|jpe?g|webp)$/i, '')
      .trim() || 'paint';
  return base + '.' + extension;
}

export type ExportImagePorts = {
  loadRgbaPng?: () => Promise<typeof import('./export-rgba-png.js')>;
};

type ExportOptions = {
  w: number;
  h: number;
  mime: string;
  transparent: boolean;
  background: string;
  quality: number;
};

export function prepareExport(
  image: CanvasImageSource,
  options: ExportOptions,
  makeCanvas: () => HTMLCanvasElement,
  ports: ExportImagePorts = {},
) {
  const { w, h, mime, transparent, background, quality } = options;
  const canvas = makeCanvas();
  const dispose = () => {
    canvas.width = canvas.height = 0;
  };
  try {
    canvas.width = w;
    canvas.height = h;
    const context = canvas.getContext('2d')!;
    if (mime === 'image/jpeg' || !transparent) {
      context.fillStyle = background;
      context.fillRect(0, 0, w, h);
    }
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, w, h);
    return {
      dispose,
      async encode() {
        try {
          if (mime === 'image/png' && transparent && ports.loadRgbaPng) {
            const encoder = await ports.loadRgbaPng().catch(() => null);
            const png = await encoder?.encodeRgbaPng(context, w, h);
            if (png) return png;
          }
          const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, quality));
          if (!blob || blob.type !== mime) throw Error('This browser cannot export the selected format.');
          return blob;
        } finally {
          dispose();
        }
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}

export async function encodeExport(
  image: CanvasImageSource,
  options: ExportOptions,
  makeCanvas: () => HTMLCanvasElement,
  ports: ExportImagePorts = {},
) {
  return prepareExport(image, options, makeCanvas, ports).encode();
}
