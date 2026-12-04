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

export async function encodeExport(image, options, makeCanvas) {
  const { w, h, mime, transparent, background, quality } = options;
  const canvas = makeCanvas();
  canvas.width = w;
  canvas.height = h;
  try {
    const context = canvas.getContext('2d');
    if (mime === 'image/jpeg' || !transparent) {
      context.fillStyle = background;
      context.fillRect(0, 0, w, h);
    }
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, w, h);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
    if (!blob || blob.type !== mime) throw Error('This browser cannot export the selected format.');
    return blob;
  } finally {
    canvas.width = canvas.height = 0;
  }
}
