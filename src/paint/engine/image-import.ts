import { fitImportedLayer, canRetainImportedSource } from './import-geometry.js';
import { beginImageImportFeedback, waitForImportPaint } from './image-import-feedback.js';
import { validRasterSize, rasterLimitText } from './raster-limits.js';
import { importCanvasContext } from './import-canvas.js';
import { assertJpegImportSize } from './jpeg-import-admission.js';
export { prepareImportArchive } from './image-import-archive.js';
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
  documentSize(): { width: number; height: number; ownerDocument: Document | null };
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
  const documentSize = ports.documentSize();
  const finish = beginImageImportFeedback(documentSize.ownerDocument);
  if (!finish) return ports.say('An image is already loading.');
  let url: string | undefined;
  try {
    url = ports.createUrl(file);
    await waitForImportPaint(documentSize.ownerDocument);
    if (!current()) return;
    if (file.type === 'image/jpeg') await assertJpegImportSize(file, ports.maxPixels);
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
    if (!validRasterSize(w, h, ports.maxPixels)) {
      ports.say('Image too large. Maximum ' + rasterLimitText(ports.maxPixels) + '.');
      return;
    }
    if (!current()) return;
    if (asLayer) {
      const { width, height } = documentSize;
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
          importCanvasContext(sourceCanvas).drawImage(img, 0, 0);
          const bounds =
            file.type === 'image/jpeg'
              ? { x: 0, y: 0, w, h }
              : (ports.pixelBounds(sourceCanvas) ?? (keepTaggedSource ? { x: 0, y: 0, w, h } : null));
          if (bounds) {
            ports.archive?.(sourceCanvas);
            original = { canvas: sourceCanvas, bounds, matrix: [scale, 0, 0, scale, x, y] };
          }
        }
      }
      importCanvasContext(canvas).drawImage(img, x, y, w * scale, h * scale);
      if (sameSize) ports.archive?.(canvas);
      ports.addLayer(canvas, file.name || 'Imported image', original);
      return;
    }
    if (!(await ports.confirmDiscard('Replace the current image? Unsaved changes will be lost.'))) return;
    if (!current()) return;
    ports.replaceDocument(img, w, h, file.name);
    ports.say('Image opened locally.');
  } catch (error) {
    ports.say(error instanceof Error ? error.message : 'Could not open that image.');
  } finally {
    finish();
    if (url !== undefined) ports.revokeUrl(url);
  }
}
