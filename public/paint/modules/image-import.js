// Generated from src/paint/engine/image-import.ts. Do not edit directly.
import { fitImportedLayer, canRetainImportedSource } from './import-geometry.js';
import { beginImageImportFeedback, waitForImportPaint } from './image-import-feedback.js';
export async function prepareImportArchive(file, image) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return;
  try {
    const path = '/paint/modules/project-icc-png.js';
    const module = await import(path);
    return await module.prepareImportedProjectPng(file, image);
  } catch {
    return undefined;
  }
}
export async function importImageFile(file, asLayer, ports) {
  if (!file || !file.type.startsWith('image/') || ports.busy()) return;
  const generation = ports.generation();
  const current = () => !ports.busy() && generation === ports.generation();
  const finish = beginImageImportFeedback();
  if (!finish) return ports.say('An image is already loading.');
  let url;
  try {
    url = ports.createUrl(file);
    await waitForImportPaint();
    if (!current()) return;
    let img;
    try {
      img = await ports.load(url);
    } catch {
      ports.say('Could not open that image.');
      return;
    }
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (w * h > ports.maxPixels || w > 8192 || h > 8192) {
      ports.say('Image too large. Maximum 8 megapixels and 8192 px per side.');
      return;
    }
    if (!current()) return;
    if (asLayer) {
      const { width, height } = ports.documentSize();
      const canvas = ports.makeCanvas();
      canvas.width = width;
      canvas.height = height;
      const { scale, x, y } = fitImportedLayer(w, h, width, height);
      let original = null;
      const sameSize = w === width && h === height;
      const keepTaggedSource = !sameSize && ports.keepSource?.();
      if (scale < 1 || keepTaggedSource) {
        if (!canRetainImportedSource(ports.currentLayerPixels(), w, h, width, height, ports.maxLayerPixels)) {
          if (scale < 1) {
            ports.say('Not enough layer memory to preserve the original image.');
            return;
          }
        } else {
          const sourceCanvas = ports.makeCanvas();
          sourceCanvas.width = w;
          sourceCanvas.height = h;
          sourceCanvas.getContext('2d').drawImage(img, 0, 0);
          const bounds = ports.pixelBounds(sourceCanvas) ?? (keepTaggedSource ? { x: 0, y: 0, w, h } : null);
          if (bounds) {
            ports.archive?.(sourceCanvas);
            original = { canvas: sourceCanvas, bounds, matrix: [scale, 0, 0, scale, x, y] };
          }
        }
      }
      canvas.getContext('2d').drawImage(img, x, y, w * scale, h * scale);
      if (sameSize) ports.archive?.(canvas);
      ports.addLayer(canvas, file.name || 'Imported image', original);
      return;
    }
    if (!(await ports.confirmDiscard('Replace the current image? Unsaved changes will be lost.'))) return;
    if (!current()) return;
    ports.replaceDocument(img, w, h, file.name);
    ports.say('Image opened locally.');
  } finally {
    finish();
    if (url !== undefined) ports.revokeUrl(url);
  }
}
