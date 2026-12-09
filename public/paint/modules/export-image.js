// Generated from src/paint/engine/export-image.ts. Do not edit directly.
const extensions = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
export function validExportSize(w, h, maxPixels) {
  return Number.isInteger(w) && Number.isInteger(h) && w >= 1 && h >= 1 && w <= 8192 && h <= 8192 && w * h <= maxPixels;
}
export function exportFilename(name, mime) {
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
export function prepareExport(image, options, makeCanvas) {
  const { w, h, mime, transparent, background, quality } = options;
  const canvas = makeCanvas();
  const dispose = () => {
    canvas.width = canvas.height = 0;
  };
  try {
    canvas.width = w;
    canvas.height = h;
    const context = canvas.getContext('2d');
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
          if (mime === 'image/png' && transparent && typeof window !== 'undefined') {
            const path = '/paint/modules/export-rgba-png.js';
            const encoder = await import(path).catch(() => null);
            const png = await encoder?.encodeRgbaPng(context, w, h);
            if (png) return png;
          }
          const blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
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
export async function encodeExport(image, options, makeCanvas) {
  return prepareExport(image, options, makeCanvas).encode();
}
