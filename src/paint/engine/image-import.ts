import { fitImportedLayer, canRetainImportedSource } from './import-geometry.js';
import { beginImageImportFeedback, waitForImportPaint } from './image-import-feedback.js';
export async function prepareImportArchive(file: Blob, image: HTMLImageElement) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return;
  try {
    const path = '/paint/modules/project-icc-png.js';
    const module: typeof import('./project-icc-png.js') = await import(path);
    return await module.prepareImportedProjectPng(file, image);
  } catch {
    // Keep the decoded working pixels if the optional source archive cannot be created.
    return undefined;
  }
}
type Bounds = { x: number; y: number; w: number; h: number };
type Original = { canvas: HTMLCanvasElement; bounds: Bounds; matrix: [number, number, number, number, number, number] };
type Ports = {
  busy(): boolean;
  generation(): unknown;
  createUrl(file: File): string;
  revokeUrl(url: string): void;
  load(url: string): Promise<HTMLImageElement>;
  maxPixels: number;
  maxLayerPixels: number;
  documentSize(): { width: number; height: number };
  makeCanvas(): HTMLCanvasElement;
  keepSource?(): boolean;
  archive?(canvas: HTMLCanvasElement): void;
  currentLayerPixels(): number;
  pixelBounds(canvas: HTMLCanvasElement): Bounds | null;
  addLayer(canvas: HTMLCanvasElement, name: string, original: Original | null): void;
  confirmDiscard(message: string): Promise<boolean>;
  replaceDocument(image: HTMLImageElement, width: number, height: number, name: string): void;
  say(message: string): void;
};
export async function importImageFile(file: File | null | undefined, asLayer: boolean, ports: Ports) {
  if (!file || !file.type.startsWith('image/') || ports.busy()) return;
  const generation = ports.generation();
  const current = () => !ports.busy() && generation === ports.generation();
  const finish = beginImageImportFeedback();
  if (!finish) return ports.say('An image is already loading.');
  let url: string | undefined;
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
      let original: Original | null = null;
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
          sourceCanvas.getContext('2d')!.drawImage(img, 0, 0);
          const bounds = ports.pixelBounds(sourceCanvas) ?? (keepTaggedSource ? { x: 0, y: 0, w, h } : null);
          if (bounds) {
            ports.archive?.(sourceCanvas);
            original = { canvas: sourceCanvas, bounds, matrix: [scale, 0, 0, scale, x, y] };
          }
        }
      }
      canvas.getContext('2d')!.drawImage(img, x, y, w * scale, h * scale);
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
