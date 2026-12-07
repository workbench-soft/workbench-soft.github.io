import { edgeBounds, edgeSupport } from './smart-edge-support.js';
import { separateSmartEdges } from './smart-edge-matte.js';
import { repairRegion, separateObjectPixels } from './selection-move.js';

type Bounds = { x: number; y: number; w: number; h: number };
type Canvas = HTMLCanvasElement;

export function extractSmartObject(source: Canvas, mask: Canvas, selection: Bounds, makeCanvas: () => Canvas) {
  const { radius, bounds } = edgeBounds(selection, source.width, source.height);
  const { x, y, w, h } = bounds;
  const pixels = source.getContext('2d')!.getImageData(x, y, w, h);
  const coverage = mask.getContext('2d')!.getImageData(x, y, w, h);
  const nearest = edgeSupport(coverage.data, w, h, radius);
  const support = makeCanvas();
  support.width = w;
  support.height = h;
  const sc = support.getContext('2d')!;
  const removal = sc.createImageData(w, h);
  for (let p = 0; p < nearest.length; p++) {
    if (nearest[p] >= 0) removal.data[p * 4 + 3] = 255;
  }
  sc.putImageData(removal, 0, 0);
  const repaired = repairRegion(source, support, bounds, makeCanvas, bounds);
  const separated = repaired
    ? separateSmartEdges(pixels.data, repaired.data, nearest, w, h)
    : separateObjectPixels(pixels.data, coverage.data, null, true);
  return { bounds, pixels, coverage: repaired ? removal : coverage, ...separated };
}
